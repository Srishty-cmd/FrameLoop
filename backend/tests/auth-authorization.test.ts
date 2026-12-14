import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildHarness, createSignedInUser } from './helpers';

const setCookie = (res: request.Response) =>
  (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];

describe('registration', () => {
  it('creates a CUSTOMER profile and sets httpOnly session cookies', async () => {
    const h = buildHarness();
    const res = await request(h.app)
      .post('/api/v1/auth/register')
      .send({ email: 'Asha@Example.com', password: 'Passw0rd1', fullName: 'Asha' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('CUSTOMER');
    expect(res.body.data.user.email).toBe('asha@example.com');
    const cookies = setCookie(res);
    expect(cookies.some((c) => c.startsWith('fl_access=') && c.includes('HttpOnly'))).toBe(true);
    expect(cookies.some((c) => c.startsWith('fl_refresh=') && c.includes('HttpOnly'))).toBe(true);
    // tokens are never in the JSON body
    expect(JSON.stringify(res.body)).not.toMatch(/at_|rt_/);
  });

  it('rejects an attempt to self-assign a role (privilege escalation)', async () => {
    const h = buildHarness();
    const res = await request(h.app)
      .post('/api/v1/auth/register')
      .send({ email: 'evil@example.com', password: 'Passw0rd1', fullName: 'Evil', role: 'ADMIN' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(h.profiles.rows.size).toBe(0);
  });

  it('rejects weak passwords and bad emails', async () => {
    const h = buildHarness();
    const weak = await request(h.app)
      .post('/api/v1/auth/register')
      .send({ email: 'a@b.co', password: 'short', fullName: 'A' });
    const bad = await request(h.app)
      .post('/api/v1/auth/register')
      .send({ email: 'nope', password: 'Passw0rd1', fullName: 'A' });
    expect(weak.status).toBe(400);
    expect(bad.status).toBe(400);
  });

  it('does not set cookies when email confirmation is required', async () => {
    const h = buildHarness();
    h.auth.requireEmailConfirmation = true;
    const res = await request(h.app)
      .post('/api/v1/auth/register')
      .send({ email: 'c@example.com', password: 'Passw0rd1', fullName: 'C' });
    expect(res.status).toBe(201);
    expect(res.body.data.emailConfirmationRequired).toBe(true);
    expect(setCookie(res)).toHaveLength(0);
  });
});

describe('login / session / logout', () => {
  it('logs in, returns the session user, and logs out', async () => {
    const h = buildHarness();
    const u = await createSignedInUser(h, 'cust@example.com');
    const agent = request.agent(h.app);
    const login = await agent
      .post('/api/v1/auth/login')
      .send({ email: u.email, password: u.password });
    expect(login.status).toBe(200);
    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('cust@example.com');
    const out = await agent.post('/api/v1/auth/logout');
    expect(out.status).toBe(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(401);
  });

  it('rejects wrong credentials with a generic message', async () => {
    const h = buildHarness();
    const u = await createSignedInUser(h, 'cust@example.com');
    const res = await request(h.app)
      .post('/api/v1/auth/login')
      .send({ email: u.email, password: 'wrongpass1' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('blocks suspended accounts', async () => {
    const h = buildHarness();
    const u = await createSignedInUser(h, 's@example.com', 'CUSTOMER', 'SUSPENDED');
    const res = await request(h.app)
      .post('/api/v1/auth/login')
      .send({ email: u.email, password: u.password });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  it('refreshes a session using the refresh cookie', async () => {
    const h = buildHarness();
    const u = await createSignedInUser(h, 'cust@example.com');
    const agent = request.agent(h.app);
    await agent.post('/api/v1/auth/login').send({ email: u.email, password: u.password });
    const res = await agent.post('/api/v1/auth/refresh');
    expect(res.status).toBe(200);
    expect(setCookie(res).some((c) => c.startsWith('fl_access='))).toBe(true);
  });
});

describe('password recovery and email verification', () => {
  it('requests password recovery and verification emails through the provider', async () => {
    const h = buildHarness();
    expect((await request(h.app).post('/api/v1/auth/forgot-password').send({ email: 'a@example.com' })).status).toBe(200);
    expect((await request(h.app).post('/api/v1/auth/resend-verification').send({ email: 'a@example.com' })).status).toBe(200);
    expect(h.auth.passwordResetRequests).toEqual(['a@example.com']);
    expect(h.auth.verificationRequests).toEqual(['a@example.com']);
  });

  it('resets a password only with a valid recovery access token', async () => {
    const h = buildHarness();
    const user = await createSignedInUser(h, 'reset@example.com');
    const invalid = await request(h.app).post('/api/v1/auth/reset-password').send({ accessToken: 'invalid-token', password: 'NewPassw0rd1' });
    expect(invalid.status).toBe(401);
    const valid = await request(h.app).post('/api/v1/auth/reset-password').send({ accessToken: user.token, password: 'NewPassw0rd1' });
    expect(valid.status).toBe(200);
    expect((await h.auth.signIn({ email: user.email, password: 'NewPassw0rd1' })).identity.id).toBe(user.id);
  });
});

describe('protected customer routes', () => {
  it('guest gets 401', async () => {
    const h = buildHarness();
    expect((await request(h.app).get('/api/v1/users/me')).status).toBe(401);
    expect((await request(h.app).get('/api/v1/auth/me')).status).toBe(401);
  });

  it('invalid token gets 401', async () => {
    const h = buildHarness();
    const res = await request(h.app).get('/api/v1/users/me').set('Authorization', 'Bearer garbage');
    expect(res.status).toBe(401);
  });

  it('customer can read and update only their own profile', async () => {
    const h = buildHarness();
    const a = await createSignedInUser(h, 'a@example.com');
    const b = await createSignedInUser(h, 'b@example.com');
    const res = await request(h.app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ fullName: 'Alice', phone: '9876543210', city: 'Pune' });
    expect(res.status).toBe(200);
    expect(res.body.data.user.fullName).toBe('Alice');
    expect(h.profiles.rows.get(a.id)!.city).toBe('Pune');
    expect(h.profiles.rows.get(b.id)!.fullName).toBe('b'); // untouched
  });

  it('cannot escalate privileges through profile update', async () => {
    const h = buildHarness();
    const a = await createSignedInUser(h, 'a@example.com');
    for (const body of [
      { role: 'ADMIN' },
      { status: 'ACTIVE' },
      { email: 'x@y.com' },
      { id: 'abc' },
    ]) {
      const res = await request(h.app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${a.token}`)
        .send(body);
      expect(res.status).toBe(400);
    }
    expect(h.profiles.rows.get(a.id)!.role).toBe('CUSTOMER');
  });

  it('validates phone numbers', async () => {
    const h = buildHarness();
    const a = await createSignedInUser(h, 'a@example.com');
    const res = await request(h.app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ phone: '12345' });
    expect(res.status).toBe(400);
  });
});

describe('admin authorization', () => {
  it('guest gets 401 on admin API', async () => {
    const h = buildHarness();
    expect((await request(h.app).get('/api/v1/admin/overview')).status).toBe(401);
  });

  it('customer gets 403 on admin API even with a valid customer token (vertical escalation)', async () => {
    const h = buildHarness();
    const c = await createSignedInUser(h, 'c@example.com');
    const res = await request(h.app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${c.token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('admin gets 200 on admin API', async () => {
    const h = buildHarness();
    await createSignedInUser(h, 'c@example.com');
    const ad = await createSignedInUser(h, 'admin@example.com', 'ADMIN');
    const res = await request(h.app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${ad.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.counts).toEqual({ customers: 1, admins: 1 });
  });

  it('customer-app cookie does not authenticate admin routes (audience separation)', async () => {
    const h = buildHarness();
    const ad = await createSignedInUser(h, 'admin@example.com', 'ADMIN');
    const res = await request(h.app)
      .get('/api/v1/admin/overview')
      .set('Cookie', `fl_access=${ad.token}`);
    expect(res.status).toBe(401);
  });

  it('admin login succeeds for admins and sets admin-scoped cookies', async () => {
    const h = buildHarness();
    const ad = await createSignedInUser(h, 'admin@example.com', 'ADMIN');
    const agent = request.agent(h.app);
    const login = await agent
      .post('/api/v1/admin/auth/login')
      .send({ email: ad.email, password: ad.password });
    expect(login.status).toBe(200);
    expect(setCookie(login).some((c) => c.startsWith('fl_admin_access='))).toBe(true);
    expect((await agent.get('/api/v1/admin/overview')).status).toBe(200);
    expect((await agent.get('/api/v1/admin/auth/me')).body.data.user.role).toBe('ADMIN');
  });

  it('admin login rejects customers and issues no cookies', async () => {
    const h = buildHarness();
    const c = await createSignedInUser(h, 'c@example.com');
    const res = await request(h.app)
      .post('/api/v1/admin/auth/login')
      .send({ email: c.email, password: c.password });
    expect(res.status).toBe(403);
    expect(setCookie(res)).toHaveLength(0);
    expect(h.auth.tokens.size).toBe(1); // only the helper's own token: the login session was revoked
  });

  it('there is no admin registration endpoint', async () => {
    const h = buildHarness();
    const body = { email: 'a@b.co', password: 'Passw0rd1', fullName: 'A' };
    // guests are stopped by the guard first; even a real admin finds no such route
    expect((await request(h.app).post('/api/v1/admin/auth/register').send(body)).status).toBe(401);
    const ad = await createSignedInUser(h, 'admin@example.com', 'ADMIN');
    const res = await request(h.app)
      .post('/api/v1/admin/auth/register')
      .set('Authorization', `Bearer ${ad.token}`)
      .send(body);
    expect(res.status).toBe(404);
  });

  it('a demoted/suspended admin is blocked immediately', async () => {
    const h = buildHarness();
    const ad = await createSignedInUser(h, 'admin@example.com', 'ADMIN');
    h.profiles.rows.get(ad.id)!.role = 'CUSTOMER';
    const res = await request(h.app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${ad.token}`);
    expect(res.status).toBe(403);
  });
});
