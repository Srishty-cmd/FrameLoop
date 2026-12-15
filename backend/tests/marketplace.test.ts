import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ListingRecord } from '../src/modules/marketplace/marketplace.repository';
import { buildHarness, type Harness } from './helpers';

let harness: Harness;

const listing = (patch: Partial<ListingRecord> = {}): ListingRecord => ({
  id: randomUUID(),
  sellerId: randomUUID(),
  category: 'RX_SPECTACLES',
  modes: ['SALE'],
  title: 'Classic Square Spectacles',
  description: 'Synthetic development listing.',
  brand: 'Ray-Ban',
  model: 'Square 01',
  frameShape: 'Square',
  frameSize: 'Medium',
  lensType: 'Single vision',
  condition: 'B',
  pricePaise: 129900,
  imagePath: '/images/marketplace/classic-square.webp',
  publishedAt: new Date('2026-12-10T10:00:00Z'),
  ...patch,
});

beforeEach(() => {
  harness = buildHarness();
  harness.marketplace.rows.push(
    listing(),
    listing({ title: 'Aviator Sunglasses', brand: 'Fastrack', category: 'SUNGLASSES', condition: 'C', pricePaise: 89900, modes: ['SALE', 'EXCHANGE'] }),
    listing({ title: 'Donation Frames', brand: 'Independent', category: 'OPTICAL_FRAME', pricePaise: null, modes: ['DONATION'] }),
  );
});

describe('public marketplace', () => {
  it('returns paginated published listings without seller private data', async () => {
    const response = await request(harness.app).get('/api/v1/marketplace?limit=2');
    expect(response.status).toBe(200);
    expect(response.body.data.items).toHaveLength(2);
    expect(response.body.data.pagination).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    expect(response.body.data.items[0]).not.toHaveProperty('sellerId');
  });

  it('validates and applies search, filters and sorting', async () => {
    const response = await request(harness.app).get('/api/v1/marketplace?q=aviator&condition=C&sort=price-asc');
    expect(response.status).toBe(200);
    expect(response.body.data.items.map((item: { title: string }) => item.title)).toEqual(['Aviator Sunglasses']);
    const category = await request(harness.app).get('/api/v1/marketplace?category=sunglasses&mode=exchange');
    expect(category.body.data.items.map((item: { title: string }) => item.title)).toEqual(['Aviator Sunglasses']);
    expect((await request(harness.app).get('/api/v1/marketplace?minPrice=200&maxPrice=100')).status).toBe(400);
    expect((await request(harness.app).get('/api/v1/marketplace?unknown=true')).status).toBe(400);
  });

  it('returns published listing detail and a standard 404', async () => {
    const id = harness.marketplace.rows[0]!.id;
    expect((await request(harness.app).get(`/api/v1/marketplace/${id}`)).body.data.title).toBe('Classic Square Spectacles');
    const missing = await request(harness.app).get(`/api/v1/marketplace/${randomUUID()}`);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });
});
