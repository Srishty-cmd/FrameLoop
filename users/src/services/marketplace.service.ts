import { api } from '@/lib/api';
import type { MarketplaceListingDetail, MarketplaceParams, MarketplaceResponse } from '@/types/marketplace.types';

const queryString = (params: MarketplaceParams) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value));
  });
  return query.toString();
};

export const marketplaceService = {
  list(params: MarketplaceParams, signal?: AbortSignal) {
    return api<MarketplaceResponse>(`/marketplace?${queryString(params)}`, { signal });
  },
  detail(id: string, signal?: AbortSignal) {
    return api<MarketplaceListingDetail>(`/marketplace/${encodeURIComponent(id)}`, { signal });
  },
};
