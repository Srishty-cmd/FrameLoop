import type { Prisma, PrismaClient } from '../../generated/prisma/client';
import type { MarketplaceQueryInput } from './marketplace.schemas';

export interface ListingRecord {
  id: string;
  sellerId: string;
  category: 'RX_SPECTACLES' | 'RX_SUNGLASSES' | 'SUNGLASSES' | 'OPTICAL_FRAME' | 'FASHION';
  modes: ('SALE' | 'EXCHANGE' | 'DONATION')[];
  title: string;
  description: string;
  brand: string;
  model: string | null;
  frameMaterial: string | null;
  frameShape: string | null;
  frameSize: string | null;
  lensType: string | null;
  colour: string | null;
  condition: 'A' | 'B' | 'C' | 'D';
  conditionNotes: string | null;
  accessories: string | null;
  deliveryOptions: string | null;
  pricePaise: number | null;
  originalPricePaise: number | null;
  imagePath: string | null;
  imagePaths: string[];
  rightSph: Numeric | null;
  rightCyl: Numeric | null;
  rightAxis: number | null;
  rightAdd: Numeric | null;
  rightPrism: string | null;
  rightBase: string | null;
  leftSph: Numeric | null;
  leftCyl: Numeric | null;
  leftAxis: number | null;
  leftAdd: Numeric | null;
  leftPrism: string | null;
  leftBase: string | null;
  pupillaryDistance: Numeric | null;
  publishedAt: Date | null;
}

type Numeric = number | { toString(): string };

export interface ListingDetailRecord extends ListingRecord {
  seller: { fullName: string; city: string | null };
}

export interface MarketplacePage {
  items: ListingRecord[];
  total: number;
}

export interface MarketplaceRepository {
  findPublished(query: MarketplaceQueryInput): Promise<MarketplacePage>;
  findPublishedById(id: string): Promise<ListingDetailRecord | null>;
}

const categoryMap = {
  'rx-spectacles': 'RX_SPECTACLES',
  'rx-sunglasses': 'RX_SUNGLASSES',
  sunglasses: 'SUNGLASSES',
  frames: 'OPTICAL_FRAME',
  'fashion-eyewear': 'FASHION',
} as const;
const modeMap = { buy: 'SALE', exchange: 'EXCHANGE', donation: 'DONATION' } as const;
const searchableCategories = (query: string): ListingRecord['category'][] => {
  const value = query.toLowerCase();
  return ([
    ['RX_SPECTACLES', 'spectacles prescription eyewear'],
    ['RX_SUNGLASSES', 'prescription sunglasses'],
    ['SUNGLASSES', 'sunglasses'],
    ['OPTICAL_FRAME', 'optical frames'],
    ['FASHION', 'fashion eyewear'],
  ] as const).filter(([, label]) => label.includes(value)).map(([category]) => category);
};

export class PrismaMarketplaceRepository implements MarketplaceRepository {
  constructor(private readonly db: PrismaClient) {}

  async findPublished(query: MarketplaceQueryInput): Promise<MarketplacePage> {
    const where: Prisma.ListingWhereInput = {
      status: 'PUBLISHED',
      category: query.category ? categoryMap[query.category] : undefined,
      brand: query.brand ? { equals: query.brand, mode: 'insensitive' } : undefined,
      condition: query.condition,
      frameShape: query.frameShape ? { equals: query.frameShape, mode: 'insensitive' } : undefined,
      frameSize: query.frameSize ? { equals: query.frameSize, mode: 'insensitive' } : undefined,
      lensType: query.lensType ? { equals: query.lensType, mode: 'insensitive' } : undefined,
      modes: query.mode ? { has: modeMap[query.mode] } : undefined,
      pricePaise:
        query.minPrice !== undefined || query.maxPrice !== undefined
          ? { gte: query.minPrice, lte: query.maxPrice }
          : undefined,
      OR: query.q
        ? [
            { title: { contains: query.q, mode: 'insensitive' } },
            { brand: { contains: query.q, mode: 'insensitive' } },
            { model: { contains: query.q, mode: 'insensitive' } },
            { frameShape: { contains: query.q, mode: 'insensitive' } },
            ...(searchableCategories(query.q).length ? [{ category: { in: searchableCategories(query.q) } }] : []),
          ]
        : undefined,
    };
    const orderBy: Prisma.ListingOrderByWithRelationInput[] =
      query.sort === 'price-asc'
        ? [{ pricePaise: 'asc' }, { publishedAt: 'desc' }]
        : query.sort === 'price-desc'
          ? [{ pricePaise: 'desc' }, { publishedAt: 'desc' }]
          : [{ publishedAt: 'desc' }];
    const [items, total] = await Promise.all([
      this.db.listing.findMany({
        where,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.db.listing.count({ where }),
    ]);
    return { items, total };
  }

  findPublishedById(id: string) {
    return this.db.listing.findFirst({
      where: { id, status: 'PUBLISHED' },
      include: { seller: { select: { fullName: true, city: true } } },
    });
  }
}
