'use client';
import { Heart, ImageOff } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { MarketplaceListing } from '@/types/marketplace.types';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function ProductCard({ listing }: { listing: MarketplaceListing }) {
  const [imageFailed, setImageFailed] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const returnTo = `${pathname}${searchParams.size ? `?${searchParams}` : ''}`;
  const detailHref = `/marketplace/${listing.id}?from=${encodeURIComponent(returnTo)}`;
  const donationOnly = listing.modes.length === 1 && listing.modes[0] === 'donation';
  return <article className="group min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
    <div className="relative aspect-[4/3] overflow-hidden bg-input">
      <Link href={detailHref} className="block size-full" aria-label={`View ${listing.title}`}>
        {listing.imageUrl && !imageFailed ? <img src={listing.imageUrl} alt={listing.title} onError={() => setImageFailed(true)} loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-[1.02]"/> : <span className="grid size-full place-items-center text-muted-foreground"><ImageOff size={28}/><span className="sr-only">Product image unavailable</span></span>}
      </Link>
      <button type="button" disabled title="Wishlist is coming in a later phase" aria-label="Save to wishlist, coming soon" className="absolute right-3 top-3 grid size-9 cursor-not-allowed place-items-center rounded-full border border-white/10 bg-black/55 text-white"><Heart size={17}/></button>
    </div>
    <div className="p-4">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link href={detailHref} className="line-clamp-1 text-sm font-semibold hover:underline">{listing.title}</Link><p className="mt-1 truncate text-xs text-muted-foreground">{listing.brand}</p></div><span className="shrink-0 rounded-full border border-border px-2 py-1 text-[0.6rem] text-body">{listing.conditionLabel}</span></div>
      <p className="mt-3 text-base font-bold">{donationOnly ? 'Free' : listing.pricePaise === null ? 'Price on request' : money.format(listing.pricePaise / 100)}</p>
      <div className="mt-3 flex flex-wrap gap-2">{listing.modes.map((mode) => <button key={mode} type="button" disabled title="This transaction flow is planned for a later phase" className="min-h-8 cursor-not-allowed rounded-full border border-border px-3 text-[0.68rem] font-semibold text-body opacity-75">{mode === 'buy' ? 'Buy' : mode === 'exchange' ? 'Exchange' : 'Request Donation'}</button>)}</div>
    </div>
  </article>;
}
