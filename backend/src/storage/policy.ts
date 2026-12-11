/**
 * Storage policy: the single source of truth for buckets, allowed file types and size limits.
 * Browsers NEVER talk to Supabase Storage directly: uploads go through the API (service-role key), which
 * validates the file first. Storage RLS therefore has no policies for anon/authenticated (see supabase/storage.sql).
 */
export const MB = 1024 * 1024;

export type BucketKey = 'productImages' | 'prescriptions' | 'avatars';

export interface BucketPolicy {
  name: string;
  /** Public buckets serve files by plain URL. Private buckets only via short-lived signed URLs. */
  isPublic: boolean;
  maxBytes: number;
  allowedMime: readonly string[];
}

export const BUCKETS: Record<BucketKey, BucketPolicy> = {
  productImages: {
    name: 'product-images',
    isPublic: true,
    maxBytes: 5 * MB,
    allowedMime: ['image/jpeg', 'image/png', 'image/webp'],
  },
  prescriptions: {
    name: 'prescriptions',
    isPublic: false, // sensitive health-related documents
    maxBytes: 5 * MB,
    allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },
  avatars: {
    name: 'avatars',
    isPublic: true,
    maxBytes: 2 * MB,
    allowedMime: ['image/jpeg', 'image/png', 'image/webp'],
  },
};

export const SIGNED_URL_DEFAULT_SECONDS = 60;
export const SIGNED_URL_MAX_SECONDS = 300;
