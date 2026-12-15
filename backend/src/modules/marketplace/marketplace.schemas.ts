import { z } from 'zod';

export const categories = [
  'rx-spectacles',
  'rx-sunglasses',
  'sunglasses',
  'frames',
  'fashion-eyewear',
] as const;
export const conditions = ['A', 'B', 'C', 'D'] as const;
export const modes = ['buy', 'exchange', 'donation'] as const;

const optionalText = z.string().trim().min(1).max(80).optional();

export const marketplaceQuerySchema = z
  .object({
    q: z.string().trim().max(120).optional(),
    category: z.enum(categories).optional(),
    brand: optionalText,
    condition: z.enum(conditions).optional(),
    frameShape: optionalText,
    frameSize: optionalText,
    lensType: optionalText,
    mode: z.enum(modes).optional(),
    minPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
    maxPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
    sort: z.enum(['latest', 'price-asc', 'price-desc', 'relevance']).default('latest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(48).default(12),
  })
  .strict()
  .refine((value) => value.minPrice === undefined || value.maxPrice === undefined || value.minPrice <= value.maxPrice, {
    message: 'Minimum price cannot exceed maximum price',
    path: ['minPrice'],
  })
  .refine((value) => value.sort !== 'relevance' || !!value.q, {
    message: 'Relevance sorting requires a search query',
    path: ['sort'],
  });

export const listingParamsSchema = z.object({ id: z.string().uuid() }).strict();

export type MarketplaceQueryInput = z.infer<typeof marketplaceQuerySchema>;
