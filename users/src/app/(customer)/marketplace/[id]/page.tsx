import { Suspense } from 'react';
import { ProductDetails } from '@/components/marketplace/product-details/product-details';
import { ProductDetailsSkeleton } from '@/components/marketplace/product-details/product-details-skeleton';
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <Suspense fallback={<ProductDetailsSkeleton/>}><ProductDetails id={id}/></Suspense>; }
