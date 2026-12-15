'use client';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useProductDetails } from '@/hooks/use-product-details';
import { ProductDetailsSkeleton } from './product-details-skeleton';
import { ProductGallery } from './product-gallery';
import { ProductInformation } from './product-information';

export function ProductDetails({ id }: { id: string }) {
  const query = useSearchParams();
  const result = useProductDetails(id);
  const requestedReturn = query.get('from');
  const returnTo = requestedReturn?.startsWith('/marketplace') && !requestedReturn.startsWith('//') ? requestedReturn : '/marketplace';
  if (result.status === 'loading') return <ProductDetailsSkeleton/>;
  if (!result.item) return <div className="mx-auto grid min-h-[60vh] max-w-3xl place-items-center rounded-2xl border border-border bg-surface p-8 text-center"><div><h1 className="text-xl font-semibold">{result.status === 'not-found' ? 'Listing unavailable' : 'Could not load listing'}</h1><p className="mt-2 text-sm text-muted-foreground">{result.message}</p><div className="mt-5 flex justify-center gap-3">{result.status === 'error' && <button type="button" onClick={result.retry} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black"><RotateCcw size={15}/>Retry</button>}<Link href={returnTo} className="inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm">Back to marketplace</Link></div></div></div>;
  return <section className="mx-auto max-w-[1400px]"><Link href={returnTo} className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full px-2 text-sm text-muted-foreground hover:text-white"><ArrowLeft size={16}/>Back</Link><div className="grid items-start gap-7 lg:grid-cols-2 xl:gap-10"><ProductGallery images={result.item.images} title={result.item.title}/><ProductInformation product={result.item}/></div></section>;
}
