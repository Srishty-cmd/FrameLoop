import { Router, type RequestHandler } from 'express';
import type { Env } from '../../config/env';
import { Errors } from '../../lib/errors';
import { sendOk } from '../../lib/response';
import { validate } from '../../middleware/validate';
import { toProfileDto } from '../users/user.service';
import { emailSchema, loginSchema, registerSchema, resetPasswordSchema } from './auth.schemas';
import type { AuthService } from './auth.service';
import {
  clearSessionCookies,
  readAccessToken,
  readRefreshToken,
  setSessionCookies,
  type Audience,
} from './session-cookies';

interface Deps {
  service: AuthService;
  env: Pick<Env, 'COOKIE_SECURE' | 'COOKIE_SAMESITE' | 'COOKIE_DOMAIN' | 'CORS_ORIGINS'>;
  authenticate: RequestHandler;
  limiter: RequestHandler;
}

/**
 * Builds the auth router for one audience.
 *  - customer: mounted at /api/v1/auth        (register, login, refresh, logout, me)
 *  - admin:    mounted at /api/v1/admin/auth  (login, refresh, logout, me) - no registration, ever.
 */
export function createAuthRouter(audience: Audience, deps: Deps): Router {
  const r = Router();

  if (audience === 'customer') {
    r.post('/register', deps.limiter, validate({ body: registerSchema }), async (req, res) => {
      const { profile, session } = await deps.service.register(req.body);
      if (session) setSessionCookies(res, deps.env, audience, session);
      sendOk(
        res,
        { user: toProfileDto(profile), emailConfirmationRequired: session === null },
        201,
      );
    });

    r.post('/forgot-password', deps.limiter, validate({ body: emailSchema }), async (req, res) => {
      await deps.service.requestPasswordReset(req.body.email, `${deps.env.CORS_ORIGINS[0]}/reset-password`);
      sendOk(res, { sent: true });
    });

    r.post('/resend-verification', deps.limiter, validate({ body: emailSchema }), async (req, res) => {
      await deps.service.resendVerification(req.body.email, `${deps.env.CORS_ORIGINS[0]}/verify-email`);
      sendOk(res, { sent: true });
    });

    r.post('/reset-password', deps.limiter, validate({ body: resetPasswordSchema }), async (req, res) => {
      await deps.service.resetPassword(req.body.accessToken, req.body.password);
      sendOk(res, { reset: true });
    });
  }

  r.post('/login', deps.limiter, validate({ body: loginSchema }), async (req, res) => {
    const { profile, session } = await deps.service.login(req.body, audience);
    setSessionCookies(res, deps.env, audience, session);
    sendOk(res, { user: toProfileDto(profile) });
  });

  r.post('/refresh', deps.limiter, async (req, res) => {
    const token = readRefreshToken(req, audience);
    if (!token) throw Errors.unauthenticated();
    const { session } = await deps.service.refresh(token);
    setSessionCookies(res, deps.env, audience, session);
    sendOk(res, { refreshed: true });
  });

  r.post('/logout', async (req, res) => {
    await deps.service.logout(readAccessToken(req, audience));
    clearSessionCookies(res, deps.env, audience);
    sendOk(res, { loggedOut: true });
  });

  r.get('/me', deps.authenticate, (req, res) => {
    sendOk(res, { user: toProfileDto(req.auth!.profile) });
  });

  return r;
}
