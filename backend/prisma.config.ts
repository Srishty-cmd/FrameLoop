import { defineConfig } from 'prisma/config';
import 'dotenv/config';

/**
 * Prisma CLI configuration (migrate / generate).
 * Migrations must use a DIRECT (non-pooled) Postgres connection; the running API uses the
 * pooled DATABASE_URL through the driver adapter in src/db/prisma.ts.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // Falls back to a syntactically valid placeholder so `prisma generate` works without credentials.
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL ??
      'postgresql://placeholder:placeholder@localhost:5432/placeholder',
  },
});
