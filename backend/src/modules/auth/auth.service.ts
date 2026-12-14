import type { AuthProvider, AuthSession } from '../../integrations/auth-provider';
import { Errors } from '../../lib/errors';
import type { ProfileRecord, ProfileRepository } from '../users/profile.repository';
import type { Audience } from './session-cookies';
import type { LoginInput, RegisterInput } from './auth.schemas';

export class AuthService {
  constructor(
    private readonly provider: AuthProvider,
    private readonly profiles: ProfileRepository,
  ) {}

  async register(
    input: RegisterInput,
  ): Promise<{ profile: ProfileRecord; session: AuthSession | null }> {
    const { identity, session } = await this.provider.signUp(input);
    // Always CUSTOMER. There is no code path in the public API that can create an admin.
    const profile = await this.profiles.createCustomerIfMissing({
      id: identity.id,
      email: identity.email,
      fullName: input.fullName,
    });
    return { profile, session };
  }

  async login(
    input: LoginInput,
    audience: Audience,
  ): Promise<{ profile: ProfileRecord; session: AuthSession }> {
    const { identity, session } = await this.provider.signIn(input);

    const profile =
      (await this.profiles.findById(identity.id)) ??
      (await this.profiles.createCustomerIfMissing({
        id: identity.id,
        email: identity.email,
        fullName: identity.email.split('@')[0] || 'Customer',
      }));

    const reject = async (err: Error): Promise<never> => {
      await this.provider.signOut(session.accessToken).catch(() => undefined); // don't leave a live session behind
      throw err;
    };

    if (profile.status === 'SUSPENDED') return reject(Errors.suspended());
    if (audience === 'admin' && profile.role !== 'ADMIN') {
      return reject(Errors.forbidden('This account is not authorized to use the admin panel'));
    }
    return { profile, session };
  }

  refresh(refreshToken: string) {
    return this.provider.refresh(refreshToken);
  }

  async logout(accessToken: string | null): Promise<void> {
    if (accessToken) await this.provider.signOut(accessToken).catch(() => undefined);
  }

  async requestPasswordReset(email: string, redirectTo: string): Promise<void> {
    await this.provider.requestPasswordReset(email, redirectTo);
  }

  async resendVerification(email: string, redirectTo: string): Promise<void> {
    await this.provider.resendVerification(email, redirectTo);
  }

  async resetPassword(accessToken: string, password: string): Promise<void> {
    const identity = await this.provider.getIdentity(accessToken);
    if (!identity) throw Errors.unauthenticated('This reset link is invalid or has expired');
    await this.provider.updatePassword(identity.id, password);
  }
}
