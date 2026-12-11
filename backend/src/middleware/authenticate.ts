import type { RequestHandler } from 'express';
import type { AuthProvider } from '../integrations/auth-provider';
import { Errors } from '../lib/errors';
import { readAccessToken, type Audience } from '../modules/auth/session-cookies';
import type { ProfileRecord, ProfileRepository, Role } from '../modules/users/profile.repository';

export interface AuthContext {
  userId: string;
  email: string;
  /** From the database profile row. NEVER from the request or JWT metadata. */
  role: Role;
  profile: ProfileRecord;
  accessToken: string;
}

/**
 * Authentication: proves who the caller is.
 *  1. read the access token (audience-specific cookie or Bearer header)
 *  2. ask Supabase Auth to validate it (signature, expiry, revocation)
 *  3. load the profile from OUR database: role and status come from here
 */
export function createAuthenticate(deps: { auth: AuthProvider; profiles: ProfileRepository }) {
  return (audience: Audience): RequestHandler =>
    async (req, _res, next) => {
      const token = readAccessToken(req, audience);
      if (!token) throw Errors.unauthenticated();

      const identity = await deps.auth.getIdentity(token);
      if (!identity) throw Errors.unauthenticated('Session expired, please sign in again');

      // Users created outside the API (e.g. in the Supabase dashboard) get a CUSTOMER profile on first use.
      const profile =
        (await deps.profiles.findById(identity.id)) ??
        (await deps.profiles.createCustomerIfMissing({
          id: identity.id,
          email: identity.email,
          fullName: identity.email.split('@')[0] || 'Customer',
        }));

      if (profile.status === 'SUSPENDED') throw Errors.suspended();

      req.auth = {
        userId: profile.id,
        email: profile.email,
        role: profile.role,
        profile,
        accessToken: token,
      };
      next();
    };
}

/** Authorization: what the (already authenticated) caller may do. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) throw Errors.unauthenticated();
    if (!roles.includes(req.auth.role)) throw Errors.forbidden();
    next();
  };
}
