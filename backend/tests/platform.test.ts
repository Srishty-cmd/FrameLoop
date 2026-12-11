import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env';
import { buildHarness } from './helpers';

describe('health and readiness', () => {
  it('GET /health is always ok', async () => {
    const res = await request(buildHarness().app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { status: 'ok' } });
  });

  it('GET /ready is 200 when dependencies are up', async () => {
    const res = await request(buildHarness().app).get('/ready');
    expect(res.status).toBe(200);
    expect(res.body.data.checks).toEqual({ database: 'up', supabaseAuth: 'up' });
  });

  it('GET /ready is 503 and names the failing dependency', async () => {
    const h = buildHarness();
    h.profiles.down = true;
    const res = await request(h.app).get('/ready');
    expect(res.status).toBe(503);
    expect(res.body.data.checks).toEqual({ database: 'down', supabaseAuth: 'up' });
  });
});

describe('security middleware', () => {
  it('sets Helmet security headers and hides x-powered-by', async () => {
    const res = await request(buildHarness().app).get('/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('CORS allows configured origins with credentials', async () => {
    const res = await request(buildHarness().app)
      .get('/health')
      .set('Origin', 'http://localhost:3000');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('CORS does not allow unknown origins', async () => {
    const res = await request(buildHarness().app)
      .get('/health')
      .set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('rejects state-changing requests from a disallowed Origin', async () => {
    const res = await request(buildHarness().app)
      .post('/api/v1/auth/login')
      .set('Origin', 'https://evil.example')
      .send({ email: 'a@b.co', password: 'x' });
    expect(res.status).toBe(403);
  });

  it('rate limits credential endpoints', async () => {
    const h = buildHarness({ authMax: 3 });
    const codes: number[] = [];
    for (let i = 0; i < 5; i++) {
      codes.push(
        (await request(h.app).post('/api/v1/auth/login').send({ email: 'a@b.co', password: 'x' }))
          .status,
      );
    }
    expect(codes.slice(0, 3)).toEqual([401, 401, 401]);
    expect(codes.slice(3)).toEqual([429, 429]);
  });
});

describe('error format', () => {
  it('unknown routes return the standard error envelope', async () => {
    const res = await request(buildHarness().app).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } });
  });

  it('malformed JSON is a 400, not a 500', async () => {
    const res = await request(buildHarness().app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('validation errors list the offending fields', async () => {
    const res = await request(buildHarness().app).post('/api/v1/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });
});

describe('environment validation', () => {
  const base = {
    SUPABASE_URL: 'https://x.supabase.co',
    SUPABASE_ANON_KEY: 'anon-key-123456',
    SUPABASE_SERVICE_ROLE_KEY: 'service-key-123456',
    DATABASE_URL: 'postgresql://u:p@h:5432/d',
  };
  it('accepts a complete config and applies defaults', () => {
    const env = loadEnv(base);
    expect(env.PORT).toBe(5000);
    expect(env.CORS_ORIGINS).toEqual(['http://localhost:3000', 'http://localhost:3001']);
    expect(env.COOKIE_SECURE).toBe(false);
  });
  it('makes cookies secure by default in production', () => {
    expect(loadEnv({ ...base, NODE_ENV: 'production' }).COOKIE_SECURE).toBe(true);
  });
  it('fails fast with a readable message when required values are missing', () => {
    expect(() => loadEnv({})).toThrow(/SUPABASE_URL/);
  });
  it('rejects wildcard CORS origins', () => {
    expect(() => loadEnv({ ...base, CORS_ORIGINS: '*' })).toThrow();
  });
});
