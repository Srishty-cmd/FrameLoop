import type { AuthError } from '@supabase/supabase-js';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Env } from '../config/env';
import type { AppError } from '../lib/errors';
import { Errors } from '../lib/errors';
import type { AuthIdentity, AuthProvider, AuthSession } from './auth-provider';

const clientOptions = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
};

/** Anon (publishable) client: used for sign-in/sign-up. Never given service-role powers. */
export function createAnonClient(
  env: Pick<Env, 'SUPABASE_URL' | 'SUPABASE_ANON_KEY'>,
): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, clientOptions);
}

/** Service-role client: bypasses RLS and Storage policies. SERVER ONLY. Used for storage + admin tasks. */
export function createServiceClient(
  env: Pick<Env, 'SUPABASE_URL' | 'SUPABASE_SERVICE_ROLE_KEY'>,
): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, clientOptions);
}

function mapError(err: AuthError): AppError {
  const code = err.code ?? '';
  if (code === 'invalid_credentials') return Errors.invalidCredentials();
  if (code === 'email_not_confirmed') return Errors.emailNotConfirmed();
  if (code === 'weak_password') return Errors.validation(undefined, 'Password is too weak');
  if (code === 'user_already_exists' || code === 'email_exists')
    return Errors.conflict('Unable to register with these details');
  if (
    code === 'over_request_rate_limit' ||
    code === 'over_email_send_rate_limit' ||
    err.status === 429
  )
    return Errors.rateLimited();
  if (
    code === 'refresh_token_not_found' ||
    code === 'refresh_token_already_used' ||
    code === 'session_not_found'
  )
    return Errors.unauthenticated('Session expired, please sign in again');
  if (err.status && err.status >= 500)
    return Errors.upstream('Authentication service is unavailable');
  if (err.status && err.status >= 400 && err.status < 500)
    return Errors.validation(undefined, err.message);
  return Errors.upstream('Authentication service is unavailable');
}

function toSession(s: {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}): AuthSession {
  return { accessToken: s.access_token, refreshToken: s.refresh_token, expiresIn: s.expires_in };
}

function toIdentity(u: { id: string; email?: string | null }): AuthIdentity {
  return { id: u.id, email: (u.email ?? '').toLowerCase() };
}

export class SupabaseAuthProvider implements AuthProvider {
  constructor(
    private readonly anon: SupabaseClient,
    private readonly service: SupabaseClient,
    private readonly env: Pick<Env, 'SUPABASE_URL' | 'SUPABASE_ANON_KEY'>,
  ) {}

  async signUp(input: { email: string; password: string; fullName: string }) {
    const { data, error } = await this.anon.auth.signUp({
      email: input.email,
      password: input.password,
      // user_metadata is client-writable in Supabase: it is only a display hint. Roles are NEVER read from it.
      options: { data: { full_name: input.fullName } },
    });
    if (error) throw mapError(error);
    if (!data.user) throw Errors.upstream();
    return {
      identity: toIdentity(data.user),
      session: data.session ? toSession(data.session) : null,
    };
  }

  async signIn(input: { email: string; password: string }) {
    const { data, error } = await this.anon.auth.signInWithPassword(input);
    if (error) throw mapError(error);
    return { identity: toIdentity(data.user), session: toSession(data.session) };
  }

  async refresh(refreshToken: string) {
    const { data, error } = await this.anon.auth.refreshSession({ refresh_token: refreshToken });
    if (error) throw mapError(error);
    if (!data.session || !data.user)
      throw Errors.unauthenticated('Session expired, please sign in again');
    return { identity: toIdentity(data.user), session: toSession(data.session) };
  }

  async getIdentity(accessToken: string) {
    const { data, error } = await this.anon.auth.getUser(accessToken);
    if (error || !data.user) return null;
    return toIdentity(data.user);
  }

  async signOut(accessToken: string) {
    // Revokes the session server-side (not just clearing cookies).
    await this.service.auth.admin.signOut(accessToken, 'local');
  }

  async requestPasswordReset(email: string, redirectTo: string) {
    const { error } = await this.anon.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw mapError(error);
  }

  async resendVerification(email: string, redirectTo: string) {
    const { error } = await this.anon.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) throw mapError(error);
  }

  async updatePassword(userId: string, password: string) {
    const { error } = await this.service.auth.admin.updateUserById(userId, { password });
    if (error) throw mapError(error);
  }

  async ping() {
    const res = await fetch(`${this.env.SUPABASE_URL}/auth/v1/health`, {
      headers: { apikey: this.env.SUPABASE_ANON_KEY },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(`Supabase auth health returned ${res.status}`);
  }
}
