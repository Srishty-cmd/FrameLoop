import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ListingDetailRecord } from '../src/modules/marketplace/marketplace.repository';
import { buildHarness, type Harness } from './helpers';

let harness: Harness;

const listing = (patch: Partial<ListingDetailRecord> = {}): ListingDetailRecord => ({
  id: randomUUID(),
  sellerId: randomUUID(),
  category: 'RX_SPECTACLES',
  modes: ['SALE'],
  title: 'Classic Square Spectacles',
  description: 'Synthetic development listing.',
  brand: 'Ray-Ban',
  model: 'Square 01',
  frameMaterial: 'Acetate',
  frameShape: 'Square',
  frameSize: '52-20-145 mm',
  lensType: 'Single vision',
  colour: 'Black',
  condition: 'B',
  conditionNotes: 'Light wear on the temples.',
  accessories: 'Protective case',
  deliveryOptions: 'Shipping or local pickup',
  pricePaise: 129900,
  originalPricePaise: 199900,
  imagePath: '/images/marketplace/classic-square.webp',
  imagePaths: ['/images/marketplace/classic-square.webp', '/images/marketplace/transparent-frame.webp'],
  rightSph: -1.5,
  rightCyl: -0.75,
  rightAxis: 180,
  rightAdd: null,
  rightPrism: null,
  rightBase: null,
  leftSph: -1.75,
  leftCyl: -0.5,
  leftAxis: 170,
  leftAdd: null,
  leftPrism: null,
  leftBase: null,
  pupillaryDistance: 63,
  publishedAt: new Date('2026-12-10T10:00:00Z'),
  seller: { fullName: 'Synthetic Seller', city: 'Pune' },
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
    const detail = await request(harness.app).get(`/api/v1/marketplace/${id}`);
    expect(detail.body.data).toMatchObject({
      title: 'Classic Square Spectacles',
      images: ['/images/marketplace/classic-square.webp', '/images/marketplace/transparent-frame.webp'],
      seller: { displayName: 'Synthetic Seller', city: 'Pune' },
      prescription: { source: 'seller-declared', right: { sph: '-1.5', axis: 180 } },
    });
    expect(detail.body.data).not.toHaveProperty('sellerId');
    expect(JSON.stringify(detail.body.data)).not.toContain('email');
    const nonPrescription = await request(harness.app).get(`/api/v1/marketplace/${harness.marketplace.rows[1]!.id}`);
    expect(nonPrescription.body.data.prescription).toBeNull();
    const missing = await request(harness.app).get(`/api/v1/marketplace/${randomUUID()}`);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });
});
