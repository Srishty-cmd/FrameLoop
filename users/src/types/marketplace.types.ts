export type MarketplaceCategory = 'rx-spectacles' | 'rx-sunglasses' | 'sunglasses' | 'frames' | 'fashion-eyewear';
export type ListingMode = 'buy' | 'exchange' | 'donation';
export type ListingCondition = 'A' | 'B' | 'C' | 'D';
export type MarketplaceSort = 'latest' | 'price-asc' | 'price-desc' | 'relevance';

export interface MarketplaceListing {
  id: string;
  category: MarketplaceCategory;
  modes: ListingMode[];
  title: string;
  description: string;
  brand: string;
  model: string | null;
  frameShape: string | null;
  frameSize: string | null;
  lensType: string | null;
  condition: ListingCondition;
  conditionLabel: string;
  pricePaise: number | null;
  imageUrl: string | null;
  publishedAt: string | null;
}

export interface MarketplaceResponse {
  items: MarketplaceListing[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface MarketplaceParams {
  q?: string;
  category?: MarketplaceCategory;
  brand?: string;
  condition?: ListingCondition;
  frameShape?: string;
  frameSize?: string;
  lensType?: string;
  mode?: ListingMode;
  minPrice?: number;
  maxPrice?: number;
  sort?: MarketplaceSort;
  page?: number;
  limit?: number;
}
