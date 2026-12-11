import type { PrismaClient } from '../../generated/prisma/client';

export type Role = 'CUSTOMER' | 'ADMIN';
export type Status = 'ACTIVE' | 'SUSPENDED';

export interface ProfileRecord {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  avatarPath: string | null;
  role: Role;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfilePatch {
  fullName?: string;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
}

/** All database access for profiles. Services depend on this interface, not on Prisma directly. */
export interface ProfileRepository {
  findById(id: string): Promise<ProfileRecord | null>;
  /** Idempotent. Always creates role=CUSTOMER; never changes the role of an existing row. */
  createCustomerIfMissing(input: {
    id: string;
    email: string;
    fullName: string;
  }): Promise<ProfileRecord>;
  update(id: string, patch: ProfilePatch): Promise<ProfileRecord>;
  countByRole(): Promise<{ customers: number; admins: number }>;
  ping(): Promise<void>;
}

export class PrismaProfileRepository implements ProfileRepository {
  constructor(private readonly db: PrismaClient) {}

  findById(id: string) {
    return this.db.profile.findUnique({ where: { id } });
  }

  createCustomerIfMissing(input: { id: string; email: string; fullName: string }) {
    return this.db.profile.upsert({
      where: { id: input.id },
      create: { id: input.id, email: input.email, fullName: input.fullName, role: 'CUSTOMER' },
      update: {}, // never touch role/status/email of an existing profile
    });
  }

  update(id: string, patch: ProfilePatch) {
    return this.db.profile.update({ where: { id }, data: patch });
  }

  async countByRole() {
    const rows = await this.db.profile.groupBy({ by: ['role'], _count: { _all: true } });
    const get = (r: Role) => rows.find((x) => x.role === r)?._count._all ?? 0;
    return { customers: get('CUSTOMER'), admins: get('ADMIN') };
  }

  async ping() {
    await this.db.$queryRaw`SELECT 1`;
  }
}
