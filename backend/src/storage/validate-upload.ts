import { randomUUID } from 'node:crypto';
import { AppError, Errors } from '../lib/errors';
import { BUCKETS, type BucketKey } from './policy';

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

/** Detect the real file type from its first bytes: the client-declared MIME type cannot be trusted. */
export function sniffMime(bytes: Uint8Array): string | null {
  const b = bytes;
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47)
    return 'image/png';
  if (
    b.length >= 12 &&
    String.fromCharCode(...b.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...b.slice(8, 12)) === 'WEBP'
  )
    return 'image/webp';
  if (b.length >= 5 && String.fromCharCode(...b.slice(0, 5)) === '%PDF-') return 'application/pdf';
  return null;
}

export interface ValidatedUpload {
  mime: string;
  ext: string;
  size: number;
}

export function validateUpload(
  bucket: BucketKey,
  file: { declaredMime: string; bytes: Uint8Array },
): ValidatedUpload {
  const policy = BUCKETS[bucket];
  const size = file.bytes.byteLength;
  if (size === 0) throw Errors.validation(undefined, 'File is empty');
  if (size > policy.maxBytes)
    throw new AppError(
      413,
      'VALIDATION_ERROR',
      `File exceeds ${policy.maxBytes / (1024 * 1024)} MB limit`,
    );
  if (!policy.allowedMime.includes(file.declaredMime))
    throw Errors.validation(undefined, 'File type not allowed');
  const actual = sniffMime(file.bytes);
  if (actual !== file.declaredMime)
    throw Errors.validation(undefined, 'File content does not match its declared type');
  return { mime: actual, ext: EXT[actual]!, size };
}

/** Random object name inside the owner's folder; the original filename is never used. */
export function buildObjectPath(userId: string, ext: string): string {
  return `${userId}/${randomUUID()}.${ext}`;
}
