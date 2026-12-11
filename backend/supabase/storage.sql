-- FrameLoop storage setup. Run ONCE in the Supabase SQL editor (Dashboard > SQL Editor).
-- Safe to re-run. It cannot live in a Prisma migration because the `storage` schema only exists on Supabase.
--
-- Design: browsers never talk to Storage directly. The Express API validates uploads (type, size, magic bytes)
-- and writes with the service-role key. Therefore NO storage.objects policies are created for anon/authenticated:
-- RLS is enabled on storage.objects by Supabase, so with no policies they can neither list, read, write nor delete
-- through the Storage API. Public buckets still serve files by plain public URL.
-- Keep limits in sync with backend/src/storage/policy.ts.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES
  ('product-images', 'product-images', true,  5242880, ARRAY['image/jpeg','image/png','image/webp']),
  ('prescriptions',  'prescriptions',  false, 5242880, ARRAY['image/jpeg','image/png','image/webp','application/pdf']),
  ('avatars',        'avatars',        true,  2097152, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Verification (expect zero rows: no client-role policies on storage objects):
-- SELECT policyname, roles FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects';
