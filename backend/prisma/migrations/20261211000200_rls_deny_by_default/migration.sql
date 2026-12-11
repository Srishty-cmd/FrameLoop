-- Phase 1: RLS "deny by default" perimeter + FK to Supabase Auth.
--
-- Why: Supabase exposes every table in `public` through its PostgREST API to the public `anon` key (and to any
-- logged-in user via the `authenticated` role). Enabling RLS with NO policies means those roles can read/write nothing.
-- FrameLoop's Express API connects as the privileged `postgres` role through Prisma, which BYPASSES RLS, so the API
-- itself is the only door into the data and MUST enforce authorization in code (docs/DATABASE.md).
--
-- This file is written to also run on a plain PostgreSQL shadow database (no `auth` schema, no anon/authenticated roles).

ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "admin_audit_log" ENABLE ROW LEVEL SECURITY;

-- Defence in depth: also remove table privileges from the Supabase client roles when they exist.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "profiles", "admin_audit_log" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "profiles", "admin_audit_log" FROM authenticated;
  END IF;
END
$$;

-- Identity mapping: profiles.id IS auth.users.id. Deleting the auth user removes the profile.
DO $$
BEGIN
  IF to_regclass('auth.users') IS NOT NULL THEN
    ALTER TABLE "profiles"
      ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES auth.users("id") ON DELETE CASCADE;
  END IF;
END
$$;

-- Data-quality constraints Prisma cannot express.
ALTER TABLE "profiles"
  ADD CONSTRAINT "profiles_email_lowercase" CHECK ("email" = lower("email")),
  ADD CONSTRAINT "profiles_full_name_length" CHECK (char_length("full_name") BETWEEN 1 AND 100),
  ADD CONSTRAINT "profiles_phone_format" CHECK ("phone" IS NULL OR "phone" ~ '^[6-9][0-9]{9}$');
