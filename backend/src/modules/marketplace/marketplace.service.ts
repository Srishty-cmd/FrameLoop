import { Errors } from '../../lib/errors';
import type { ListingDetailRecord, ListingRecord, MarketplaceRepository } from './marketplace.repository';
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
const categoryLabels = { RX_SPECTACLES: 'Spectacles', RX_SUNGLASSES: 'Prescription Sunglasses', SUNGLASSES: 'Sunglasses', OPTICAL_FRAME: 'Optical Frames', FASHION: 'Fashion Eyewear' } as const;

const toDto = (listing: ListingRecord) => ({
  id: listing.id,
  category: categoryMap[listing.category],
  modes: listing.modes.map((mode) => modeMap[mode]),
  title: listing.title,
  description: listing.description,
  brand: listing.brand,
  model: listing.model,
  frameMaterial: listing.frameMaterial,
  frameShape: listing.frameShape,
  frameSize: listing.frameSize,
  lensType: listing.lensType,
  colour: listing.colour,
  condition: listing.condition,
  conditionLabel: conditionLabels[listing.condition],
  pricePaise: listing.pricePaise,
  originalPricePaise: listing.originalPricePaise,
  imageUrl: listing.imagePath,
  publishedAt: listing.publishedAt?.toISOString() ?? null,
});

const numberText = (value: ListingRecord['rightSph']) => value === null ? null : value.toString();

const toDetailDto = (listing: ListingDetailRecord) => ({
  ...toDto(listing),
  categoryLabel: categoryLabels[listing.category],
  images: [...new Set([listing.imagePath, ...listing.imagePaths].filter((path): path is string => Boolean(path)))],
  conditionNotes: listing.conditionNotes,
  accessories: listing.accessories,
  deliveryOptions: listing.deliveryOptions,
  seller: { displayName: listing.seller.fullName, city: listing.seller.city },
  prescription: listing.category === 'RX_SPECTACLES' || listing.category === 'RX_SUNGLASSES' ? {
    right: { sph: numberText(listing.rightSph), cyl: numberText(listing.rightCyl), axis: listing.rightAxis, add: numberText(listing.rightAdd), prism: listing.rightPrism, base: listing.rightBase },
    left: { sph: numberText(listing.leftSph), cyl: numberText(listing.leftCyl), axis: listing.leftAxis, add: numberText(listing.leftAdd), prism: listing.leftPrism, base: listing.leftBase },
    pupillaryDistance: numberText(listing.pupillaryDistance),
    source: 'seller-declared' as const,
  } : null,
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
    return toDetailDto(listing);
  }
}
