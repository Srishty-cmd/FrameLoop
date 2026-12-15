import { Errors } from '../../lib/errors';
import type { ListingRecord, MarketplaceRepository } from './marketplace.repository';
import type { MarketplaceQueryInput } from './marketplace.schemas';

const categoryMap = {
  RX_SPECTACLES: 'rx-spectacles',
  RX_SUNGLASSES: 'rx-sunglasses',
  SUNGLASSES: 'sunglasses',
  OPTICAL_FRAME: 'frames',
  FASHION: 'fashion-eyewear',
} as const;
const modeMap = { SALE: 'buy', EXCHANGE: 'exchange', DONATION: 'donation' } as const;
const conditionLabels = { A: 'Like New', B: 'Great Condition', C: 'Good Condition', D: 'Fair Condition' } as const;

const toDto = (listing: ListingRecord) => ({
  id: listing.id,
  category: categoryMap[listing.category],
  modes: listing.modes.map((mode) => modeMap[mode]),
  title: listing.title,
  description: listing.description,
  brand: listing.brand,
  model: listing.model,
  frameShape: listing.frameShape,
  frameSize: listing.frameSize,
  lensType: listing.lensType,
  condition: listing.condition,
  conditionLabel: conditionLabels[listing.condition],
  pricePaise: listing.pricePaise,
  imageUrl: listing.imagePath,
  publishedAt: listing.publishedAt?.toISOString() ?? null,
});

export class MarketplaceService {
  constructor(private readonly listings: MarketplaceRepository) {}

  async list(query: MarketplaceQueryInput) {
    const page = await this.listings.findPublished(query);
    return {
      items: page.items.map(toDto),
      pagination: {
        page: query.page,
        limit: query.limit,
        total: page.total,
        totalPages: Math.ceil(page.total / query.limit),
      },
    };
  }

  async detail(id: string) {
    const listing = await this.listings.findPublishedById(id);
    if (!listing) throw Errors.notFound('Listing not found');
    return toDto(listing);
  }
}
