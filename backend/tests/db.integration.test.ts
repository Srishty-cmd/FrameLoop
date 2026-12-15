import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPrisma } from '../src/db/prisma';
import { PrismaProfileRepository } from '../src/modules/users/profile.repository';

/**
 * Real-database integration tests. Skipped unless TEST_DATABASE_URL points at a Postgres where
 * `prisma migrate deploy` has been run. For Supabase-like behaviour the database should have
 * auth.users and the anon/authenticated roles (Supabase has them; see README "Testing the database layer").
 * Use a THROWAWAY database: these tests insert and delete rows.
 */
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)('database (real PostgreSQL)', () => {
  const db = createPrisma({ DATABASE_URL: url ?? '' });
  const repo = new PrismaProfileRepository(db);
  const ids: string[] = [];

  async function newAuthUser(email: string) {
    const id = randomUUID();
    ids.push(id);
    await db.$executeRawUnsafe(`INSERT INTO auth.users (id, email) VALUES ('${id}', '${email}')`);
    return id;
  }

  beforeAll(async () => {
    await repo.ping();
  });
  afterAll(async () => {
    if (ids.length) {
      await db.$executeRawUnsafe(
        `DELETE FROM profiles WHERE id IN (${ids.map((i) => `'${i}'`).join(',')})`,
      );
      await db.$executeRawUnsafe(
        `DELETE FROM auth.users WHERE id IN (${ids.map((i) => `'${i}'`).join(',')})`,
      );
    }
    await db.$disconnect();
  });

  it('creates a CUSTOMER profile and is idempotent', async () => {
    const id = await newAuthUser(`c-${id8()}@example.com`);
    const email = `c-${id8()}@example.com`;
    const a = await repo.createCustomerIfMissing({ id, email, fullName: 'Cust One' });
    expect(a.role).toBe('CUSTOMER');
    expect(a.status).toBe('ACTIVE');
    const b = await repo.createCustomerIfMissing({
      id,
      email: 'other@example.com',
      fullName: 'Changed',
    });
    expect(b.fullName).toBe('Cust One'); // existing row untouched
  });

  it('never lets createCustomerIfMissing downgrade or change an admin', async () => {
    const id = await newAuthUser(`a-${id8()}@example.com`);
    await db.profile.create({
      data: { id, email: `a-${id8()}@example.com`, fullName: 'Adm', role: 'ADMIN' },
    });
    const again = await repo.createCustomerIfMissing({ id, email: 'x@example.com', fullName: 'X' });
    expect(again.role).toBe('ADMIN');
  });

  it('updates and counts by role', async () => {
    const id = await newAuthUser(`u-${id8()}@example.com`);
    await repo.createCustomerIfMissing({ id, email: `u-${id8()}@example.com`, fullName: 'U' });
    const updated = await repo.update(id, { phone: '9876543210', city: 'Pune' });
    expect(updated.city).toBe('Pune');
    const counts = await repo.countByRole();
    expect(counts.customers).toBeGreaterThan(0);
  });

  it('enforces profile CHECK constraints', async () => {
    const id = await newAuthUser(`k-${id8()}@example.com`);
    await expect(
      db.profile.create({ data: { id, email: 'UPPER@EXAMPLE.COM', fullName: 'K' } }),
    ).rejects.toThrow();
    await expect(
      db.profile.create({
        data: { id, email: `k-${id8()}@example.com`, fullName: 'K', phone: '12345' },
      }),
    ).rejects.toThrow();
  });

  it('rejects a profile whose id has no auth.users row (foreign key)', async () => {
    await expect(
      db.profile.create({
        data: { id: randomUUID(), email: `fk-${id8()}@example.com`, fullName: 'FK' },
      }),
    ).rejects.toThrow();
  });

  it('has RLS enabled on all tables', async () => {
    const rows = await db.$queryRawUnsafe<{ relname: string; relrowsecurity: boolean }[]>(
      `SELECT relname, relrowsecurity FROM pg_class WHERE relname IN ('profiles','admin_audit_log','listings') AND relkind='r'`,
    );
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.relrowsecurity)).toBe(true);
  });

  for (const role of ['anon', 'authenticated']) {
    it(`denies direct access to profiles and audit log for the ${role} role`, async () => {
      for (const table of ['profiles', 'admin_audit_log', 'listings']) {
        await expect(
          db.$transaction(async (tx) => {
            await tx.$executeRawUnsafe(`SET LOCAL ROLE ${role}`);
            return tx.$queryRawUnsafe(`SELECT * FROM ${table}`);
          }),
        ).rejects.toThrow(/permission denied/i);
      }
    });
  }
});

function id8() {
  return randomUUID().slice(0, 8);
}
