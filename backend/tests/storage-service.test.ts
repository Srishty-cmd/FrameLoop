import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { StorageService } from '../src/storage/storage.service';

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

function fakeClient() {
  const upload = vi.fn().mockResolvedValue({ error: null });
  const createSignedUrl = vi
    .fn()
    .mockResolvedValue({ data: { signedUrl: 'https://signed' }, error: null });
  const from = vi.fn().mockReturnValue({ upload, createSignedUrl, remove: vi.fn() });
  return {
    client: { storage: { from } } as unknown as SupabaseClient,
    upload,
    createSignedUrl,
    from,
  };
}

describe('StorageService', () => {
  it('uploads valid files into the owner folder of the right bucket', async () => {
    const f = fakeClient();
    const res = await new StorageService(f.client).upload('prescriptions', 'user-1', {
      declaredMime: 'image/png',
      bytes: png,
    });
    expect(f.from).toHaveBeenCalledWith('prescriptions');
    expect(res.path).toMatch(/^user-1\//);
    expect(f.upload).toHaveBeenCalledWith(res.path, png, {
      contentType: 'image/png',
      upsert: false,
    });
  });

  it('never calls storage for an invalid file', async () => {
    const f = fakeClient();
    const bad = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]);
    await expect(
      new StorageService(f.client).upload('productImages', 'u', {
        declaredMime: 'image/png',
        bytes: bad,
      }),
    ).rejects.toThrow();
    expect(f.upload).not.toHaveBeenCalled();
  });

  it('clamps signed URL lifetime to the 300 s maximum', async () => {
    const f = fakeClient();
    await new StorageService(f.client).signedUrl('prescriptions', 'u/x.png', 86_400);
    expect(f.createSignedUrl).toHaveBeenCalledWith('u/x.png', 300);
  });

  it('uses a 60 s signed URL by default', async () => {
    const f = fakeClient();
    await new StorageService(f.client).signedUrl('prescriptions', 'u/x.png');
    expect(f.createSignedUrl).toHaveBeenCalledWith('u/x.png', 60);
  });
});
