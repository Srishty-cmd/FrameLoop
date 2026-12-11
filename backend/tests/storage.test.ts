import { describe, expect, it } from 'vitest';
import { BUCKETS } from '../src/storage/policy';
import { buildObjectPath, sniffMime, validateUpload } from '../src/storage/validate-upload';

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const pdf = new TextEncoder().encode('%PDF-1.7 content');
const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03]);

describe('storage policy', () => {
  it('keeps prescriptions private and product images public', () => {
    expect(BUCKETS.prescriptions.isPublic).toBe(false);
    expect(BUCKETS.productImages.isPublic).toBe(true);
  });
  it('detects real file types from magic bytes', () => {
    expect(sniffMime(png)).toBe('image/png');
    expect(sniffMime(pdf)).toBe('application/pdf');
    expect(sniffMime(exe)).toBeNull();
  });
  it('accepts a valid prescription PDF but not as a product image', () => {
    expect(
      validateUpload('prescriptions', { declaredMime: 'application/pdf', bytes: pdf }).ext,
    ).toBe('pdf');
    expect(() =>
      validateUpload('productImages', { declaredMime: 'application/pdf', bytes: pdf }),
    ).toThrow();
  });
  it('rejects a disguised executable', () => {
    expect(() =>
      validateUpload('productImages', { declaredMime: 'image/png', bytes: exe }),
    ).toThrow(/does not match/);
  });
  it('rejects oversized and empty files', () => {
    const big = new Uint8Array(BUCKETS.avatars.maxBytes + 1);
    big.set(png);
    expect(() => validateUpload('avatars', { declaredMime: 'image/png', bytes: big })).toThrow(
      /limit/,
    );
    expect(() =>
      validateUpload('avatars', { declaredMime: 'image/png', bytes: new Uint8Array(0) }),
    ).toThrow(/empty/);
  });
  it('builds object paths inside the owner folder with random names', () => {
    const p = buildObjectPath('user-1', 'png');
    expect(p).toMatch(/^user-1\/[0-9a-f-]{36}\.png$/);
  });
});
