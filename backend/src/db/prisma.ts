import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import type { Env } from '../config/env';

/**
 * Prisma connects to Supabase Postgres as a privileged role (postgres), which BYPASSES Row Level Security.
 * Therefore authorization for every query MUST be enforced in the service layer (see docs/DATABASE.md).
 */
export function createPrisma(env: Pick<Env, 'DATABASE_URL'>): PrismaClient {
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export type { PrismaClient };
