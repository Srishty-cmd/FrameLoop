import { randomUUID } from 'node:crypto';
import type { Express } from 'express';
import { createApp } from '../src/app';
import { loadEnv, type Env } from '../src/config/env';
import type { AuthIdentity, AuthProvider, AuthSession } from '../src/integrations/auth-provider';
import { AppError, Errors } from '../src/lib/errors';
import { createLogger } from '../src/lib/logger';
import type {
  ListingDetailRecord,
  MarketplacePage,
  MarketplaceRepository,
} from '../src/modules/marketplace/marketplace.repository';
import type { MarketplaceQueryInput } from '../src/modules/marketplace/marketplace.schemas';
import type {
  ProfilePatch,
  ProfileRecord,
  ProfileRepository,
  Role,
} from '../src/modules/users/profile.repository';

export const testEnv = (over: Record<string, string> = {}): Env =>
  loadEnv({
    NODE_ENV: 'test',
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_ANON_KEY: 'test-anon-key-000000',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-key-000000',
    DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
    ...over,
  });

/** In-memory stand-in for Supabase Auth (tests only). Real Supabase is never mocked at runtime. */
export class FakeAuthProvider implements AuthProvider {
  users = new Map<string, { id: string; email: string; password: string }>();
  tokens = new Map<string, string>(); // access token -> user id
  refreshTokens = new Map<string, string>();
  passwordResetRequests: string[] = [];
  verificationRequests: string[] = [];
  down = false;
  requireEmailConfirmation = false;

  private issue(id: string): AuthSession {
    const accessToken = `at_${randomUUID()}`;
    const refreshToken = `rt_${randomUUID()}`;
    this.tokens.set(accessToken, id);
    this.refreshTokens.set(refreshToken, id);
    return { accessToken, refreshToken, expiresIn: 3600 };
  }

  addUser(email: string, password: string): AuthIdentity {
    const id = randomUUID();
    this.users.set(id, { id, email, password });
    return { id, email };
  }

  async signUp(input: { email: string; password: string; fullName: string }) {
    if ([...this.users.values()].some((u) => u.email === input.email))
      throw Errors.conflict('Unable to register with these details');
    const { id } = this.addUser(input.email, input.password);
    return {
      identity: { id, email: input.email },
      session: this.requireEmailConfirmation ? null : this.issue(id),
    };
  }

  async signIn(input: { email: string; password: string }) {
    const u = [...this.users.values()].find(
      (x) => x.email === input.email && x.password === input.password,
    );
    if (!u) throw Errors.invalidCredentials();
    return { identity: { id: u.id, email: u.email }, session: this.issue(u.id) };
  }

  async refresh(refreshToken: string) {
    const id = this.refreshTokens.get(refreshToken);
    if (!id) throw Errors.unauthenticated();
    const u = this.users.get(id)!;
    return { identity: { id, email: u.email }, session: this.issue(id) };
  }

  async getIdentity(token: string) {
    const id = this.tokens.get(token);
    const u = id ? this.users.get(id) : undefined;
    return u ? { id: u.id, email: u.email } : null;
  }

  async signOut(token: string) {
    this.tokens.delete(token);
  }

  async requestPasswordReset(email: string) {
    this.passwordResetRequests.push(email);
  }

  async resendVerification(email: string) {
    this.verificationRequests.push(email);
  }

  async updatePassword(userId: string, password: string) {
    const user = this.users.get(userId);
    if (!user) throw Errors.unauthenticated();
    user.password = password;
  }

  async ping() {
    if (this.down) throw new Error('down');
  }
}

export class InMemoryProfiles implements ProfileRepository {
  rows = new Map<string, ProfileRecord>();
  down = false;

  seed(
    id: string,
    email: string,
    role: Role = 'CUSTOMER',
    status: 'ACTIVE' | 'SUSPENDED' = 'ACTIVE',
  ) {
    const now = new Date();
    const rec: ProfileRecord = {
      id,
      email,
      fullName: email.split('@')[0]!,
      phone: null,
      city: null,
      state: null,
      avatarPath: null,
      role,
      status,
      createdAt: now,
      updatedAt: now,
    };
    this.rows.set(id, rec);
    return rec;
  }
  async findById(id: string) {
    return this.rows.get(id) ?? null;
  }
  async createCustomerIfMissing(i: { id: string; email: string; fullName: string }) {
    return this.rows.get(i.id) ?? { ...this.seed(i.id, i.email), fullName: i.fullName };
  }
  async update(id: string, patch: ProfilePatch) {
    const cur = this.rows.get(id);
    if (!cur) throw new AppError(404, 'NOT_FOUND', 'nf');
    const next = { ...cur, ...patch, updatedAt: new Date() };
    this.rows.set(id, next);
    return next;
  }
  async countByRole() {
    const all = [...this.rows.values()];
    return {
      customers: all.filter((r) => r.role === 'CUSTOMER').length,
      admins: all.filter((r) => r.role === 'ADMIN').length,
    };
  }
  async ping() {
    if (this.down) throw new Error('down');
  }
}

export class InMemoryMarketplace implements MarketplaceRepository {
  rows: ListingDetailRecord[] = [];

  async findPublished(query: MarketplaceQueryInput): Promise<MarketplacePage> {
    let items = this.rows.filter((row) => {
      if (query.q) {
          const category = { RX_SPECTACLES: 'spectacles prescription eyewear', RX_SUNGLASSES: 'prescription sunglasses', SUNGLASSES: 'sunglasses', OPTICAL_FRAME: 'optical frames', FASHION: 'fashion eyewear' }[row.category];
          const haystack = [row.title, row.brand, row.model, row.frameShape, category].join(' ').toLowerCase();
        if (!haystack.includes(query.q.toLowerCase())) return false;
      }
        const categoryMap = { 'rx-spectacles': 'RX_SPECTACLES', 'rx-sunglasses': 'RX_SUNGLASSES', sunglasses: 'SUNGLASSES', frames: 'OPTICAL_FRAME', 'fashion-eyewear': 'FASHION' } as const;
        const modeMap = { buy: 'SALE', exchange: 'EXCHANGE', donation: 'DONATION' } as const;
        if (query.category && row.category !== categoryMap[query.category]) return false;
        if (query.mode && !row.modes.includes(modeMap[query.mode])) return false;
      if (query.condition && row.condition !== query.condition) return false;
      if (query.brand && row.brand.toLowerCase() !== query.brand.toLowerCase()) return false;
        if (query.frameShape && row.frameShape?.toLowerCase() !== query.frameShape.toLowerCase()) return false;
        if (query.frameSize && row.frameSize?.toLowerCase() !== query.frameSize.toLowerCase()) return false;
        if (query.lensType && row.lensType?.toLowerCase() !== query.lensType.toLowerCase()) return false;
      if (query.minPrice !== undefined && (row.pricePaise ?? -1) < query.minPrice) return false;
      if (query.maxPrice !== undefined && (row.pricePaise ?? Infinity) > query.maxPrice) return false;
      return true;
    });
    if (query.sort === 'price-asc') items = [...items].sort((a, b) => (a.pricePaise ?? Infinity) - (b.pricePaise ?? Infinity));
    if (query.sort === 'price-desc') items = [...items].sort((a, b) => (b.pricePaise ?? -1) - (a.pricePaise ?? -1));
    const total = items.length;
    return { items: items.slice((query.page - 1) * query.limit, query.page * query.limit), total };
  }

  async findPublishedById(id: string) {
    return this.rows.find((row) => row.id === id) ?? null;
  }
}

export interface Harness {
  app: Express;
  auth: FakeAuthProvider;
  profiles: InMemoryProfiles;
  marketplace: InMemoryMarketplace;
  env: Env;
}

export function buildHarness(
  opts: { envOver?: Record<string, string>; globalMax?: number; authMax?: number } = {},
): Harness {
  const env = testEnv(opts.envOver);
  const auth = new FakeAuthProvider();
  const profiles = new InMemoryProfiles();
  const marketplace = new InMemoryMarketplace();
  const app = createApp({
    env,
    logger: createLogger(env),
    auth,
    profiles,
    marketplace,
    rateLimits: { globalMax: opts.globalMax ?? 10_000, authMax: opts.authMax ?? 10_000 },
  });
  return { app, auth, profiles, marketplace, env };
}

/** Creates an auth user + profile and returns a valid access token. */
export async function createSignedInUser(
  h: Harness,
  email: string,
  role: Role = 'CUSTOMER',
  status: 'ACTIVE' | 'SUSPENDED' = 'ACTIVE',
) {
  const password = 'Passw0rdTest';
  const identity = h.auth.addUser(email, password);
  h.profiles.seed(identity.id, email, role, status);
  const { session } = await h.auth.signIn({ email, password });
  return { id: identity.id, email, password, token: session.accessToken };
}
