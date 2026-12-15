import { Suspense } from 'react';
import { MarketplaceScreen } from '@/components/marketplace/marketplace-screen';
import { ProductGridSkeleton } from '@/components/marketplace/product-skeleton';

export default function MarketplacePage() { return <Suspense fallback={<ProductGridSkeleton/>}><MarketplaceScreen/></Suspense>; }
