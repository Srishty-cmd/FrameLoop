/**
 * Secure admin provisioning. The ONLY supported way to create an administrator.
 * Runs on a trusted machine with the backend .env (service-role key + database access); never exposed over HTTP.
 *
 *   npm run admin:provision -- --email you@example.com --name "Your Name"      (password via ADMIN_PASSWORD env var)
 *   npm run admin:provision -- --email existing@user.com --promote-only
 */
import 'dotenv/config';
import { loadEnv } from '../src/config/env';
import { createPrisma } from '../src/db/prisma';
import { createServiceClient } from '../src/integrations/supabase';
import { passwordSchema } from '../src/modules/auth/auth.schemas';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg('email')?.trim().toLowerCase();
  const name = arg('name') ?? 'Administrator';
  const promoteOnly = process.argv.includes('--promote-only');
  if (!email) throw new Error('Usage: --email <address> [--name "<full name>"] [--promote-only]');

  const env = loadEnv();
  const supabase = createServiceClient(env);
  const prisma = createPrisma(env);

  try {
    let userId: string | undefined;

    if (!promoteOnly) {
      const password = process.env.ADMIN_PASSWORD;
      if (!password)
        throw new Error(
          'Set the ADMIN_PASSWORD environment variable (it is never accepted as a CLI argument, to keep it out of shell history).',
        );
      const check = passwordSchema.safeParse(password);
      if (!check.success) throw new Error(`Weak password: ${check.error.issues[0]?.message}`);
      const created = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: name },
      });
      if (created.error && created.error.code !== 'email_exists')
        throw new Error(`Supabase: ${created.error.message}`);
      userId = created.data?.user?.id;
    }

    if (!userId) {
      // existing user: find by email
      for (let page = 1; page <= 50 && !userId; page++) {
        const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
        if (error) throw new Error(`Supabase: ${error.message}`);
        userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
        if (data.users.length < 200) break;
      }
    }
    if (!userId) throw new Error(`No Supabase Auth user found for ${email}`);

    const profile = await prisma.profile.upsert({
      where: { id: userId },
      create: { id: userId, email, fullName: name, role: 'ADMIN' },
      update: { role: 'ADMIN', status: 'ACTIVE' },
    });
    await prisma.adminAuditLog.create({
      data: {
        actorId: null,
        action: 'admin.provisioned',
        targetType: 'profile',
        targetId: profile.id,
        meta: { email, via: 'cli' },
      },
    });
    console.log(`OK: ${email} is now an ADMIN (profile ${profile.id}).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(`ERROR: ${(e as Error).message}`);
  process.exit(1);
});
