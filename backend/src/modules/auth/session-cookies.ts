import type { CookieOptions, Request, Response } from 'express';
import type { Env } from '../../config/env';
import type { AuthSession } from '../../integrations/auth-provider';

/**
 * Customer and admin apps run on the same host in development (localhost:3000 / :3001) and browsers share
 * cookies across ports, so each audience gets its OWN cookie names. Logging in to one app never logs you into the other.
 */
export type Audience = 'customer' | 'admin';

export const COOKIE_NAMES = {
  customer: { access: 'fl_access', refresh: 'fl_refresh' },
  admin: { access: 'fl_admin_access', refresh: 'fl_admin_refresh' },
} as const;

const REFRESH_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

type CookieEnv = Pick<Env, 'COOKIE_SECURE' | 'COOKIE_SAMESITE' | 'COOKIE_DOMAIN'>;

function baseOptions(env: CookieEnv): CookieOptions {
  return {
    httpOnly: true, // JavaScript in the browser can never read the tokens (XSS cannot steal sessions)
    secure: env.COOKIE_SECURE || env.COOKIE_SAMESITE === 'none',
    sameSite: env.COOKIE_SAMESITE,
    domain: env.COOKIE_DOMAIN || undefined,
    path: '/',
  };
}

export function setSessionCookies(
  res: Response,
  env: CookieEnv,
  audience: Audience,
  session: AuthSession,
): void {
  const names = COOKIE_NAMES[audience];
  const base = baseOptions(env);
  res.cookie(names.access, session.accessToken, { ...base, maxAge: session.expiresIn * 1000 });
  res.cookie(names.refresh, session.refreshToken, {
    ...base,
    maxAge: REFRESH_MAX_AGE_MS,
    path: '/api/v1', // refresh token is only ever sent to API auth endpoints
  });
}

export function clearSessionCookies(res: Response, env: CookieEnv, audience: Audience): void {
  const names = COOKIE_NAMES[audience];
  const base = baseOptions(env);
  res.clearCookie(names.access, base);
  res.clearCookie(names.refresh, { ...base, path: '/api/v1' });
}

/** Access token from the audience's cookie, or an `Authorization: Bearer` header (API clients/tests). */
export function readAccessToken(req: Request, audience: Audience): string | null {
  const cookie = req.cookies?.[COOKIE_NAMES[audience].access];
  if (typeof cookie === 'string' && cookie) return cookie;
  const header = req.get('authorization');
  if (header?.startsWith('Bearer ')) return header.slice(7).trim() || null;
  return null;
}

export function readRefreshToken(req: Request, audience: Audience): string | null {
  const v = req.cookies?.[COOKIE_NAMES[audience].refresh];
  return typeof v === 'string' && v ? v : null;
}
