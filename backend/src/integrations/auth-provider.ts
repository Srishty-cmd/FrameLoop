/** Abstraction over the identity provider (Supabase Auth). Lets us unit-test authorization without the network. */
export interface AuthIdentity {
  id: string;
  email: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  /** Access token lifetime in seconds. */
  expiresIn: number;
}

export interface AuthProvider {
  /** session is null when the project requires email confirmation before first sign-in. */
  signUp(input: { email: string; password: string; fullName: string }): Promise<{
    identity: AuthIdentity;
    session: AuthSession | null;
  }>;
  signIn(input: {
    email: string;
    password: string;
  }): Promise<{ identity: AuthIdentity; session: AuthSession }>;
  refresh(refreshToken: string): Promise<{ identity: AuthIdentity; session: AuthSession }>;
  /** Validates an access token with the identity provider. Returns null if invalid/expired/revoked. */
  getIdentity(accessToken: string): Promise<AuthIdentity | null>;
  signOut(accessToken: string): Promise<void>;
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  resendVerification(email: string, redirectTo: string): Promise<void>;
  updatePassword(userId: string, password: string): Promise<void>;
  /** Cheap reachability probe for /ready. */
  ping(): Promise<void>;
}
