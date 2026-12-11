import type { SupabaseClient } from '@supabase/supabase-js';
import { Errors } from '../lib/errors';
import {
  BUCKETS,
  SIGNED_URL_DEFAULT_SECONDS,
  SIGNED_URL_MAX_SECONDS,
  type BucketKey,
} from './policy';
import { buildObjectPath, validateUpload } from './validate-upload';

/** Thin wrapper around Supabase Storage using the SERVICE-ROLE client (server only). Not exposed over HTTP yet. */
export class StorageService {
  constructor(private readonly service: SupabaseClient) {}

  async upload(
    bucket: BucketKey,
    ownerId: string,
    file: { declaredMime: string; bytes: Uint8Array },
  ) {
    const v = validateUpload(bucket, file);
    const path = buildObjectPath(ownerId, v.ext);
    const { error } = await this.service.storage
      .from(BUCKETS[bucket].name)
      .upload(path, file.bytes, { contentType: v.mime, upsert: false });
    if (error) throw Errors.upstream('File storage is unavailable');
    return { path, mime: v.mime, size: v.size };
  }

  /** Time-limited access for private files. The CALLER must have verified the user may access `path`. */
  async signedUrl(bucket: BucketKey, path: string, seconds = SIGNED_URL_DEFAULT_SECONDS) {
    const ttl = Math.min(Math.max(1, seconds), SIGNED_URL_MAX_SECONDS);
    const { data, error } = await this.service.storage
      .from(BUCKETS[bucket].name)
      .createSignedUrl(path, ttl);
    if (error || !data) throw Errors.upstream('File storage is unavailable');
    return data.signedUrl;
  }

  async remove(bucket: BucketKey, path: string) {
    await this.service.storage.from(BUCKETS[bucket].name).remove([path]);
  }
}
