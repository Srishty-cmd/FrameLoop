'use client';
import { ArrowLeftRight, Heart, HandHeart, ImageOff, ShoppingCart } from 'lucide-react';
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
  const discount = listing.pricePaise !== null && listing.originalPricePaise !== null && listing.originalPricePaise > listing.pricePaise ? Math.round((1 - listing.pricePaise / listing.originalPricePaise) * 100) : 0;
  const action = 'flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[0.8rem] font-semibold transition';
  return <article className="group min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
    <div className="relative aspect-[12/5] overflow-hidden bg-input">
      <Link href={detailHref} className="block size-full" aria-label={`View ${listing.title}`}>
        {listing.imageUrl && !imageFailed ? <img src={listing.imageUrl} alt={listing.title} onError={() => setImageFailed(true)} loading="lazy" decoding="async" className="size-full object-cover object-[center_52%]"/> : <span className="grid size-full place-items-center text-muted-foreground"><ImageOff size={28}/><span className="sr-only">Product image unavailable</span></span>}
      </Link>
      <button type="button" disabled title="Wishlist is coming in a later phase" aria-label="Save to wishlist, coming soon" className="absolute right-3 top-3 grid size-9 cursor-not-allowed place-items-center rounded-full bg-black/55 text-white"><Heart size={17}/></button>
    </div>
    <div className="space-y-2.5 p-3.5">
      <Link href={detailHref} className="line-clamp-1 text-[0.95rem] font-semibold hover:underline">{listing.title}</Link>
      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground"><span className="truncate">{listing.brand}</span><span aria-hidden>·</span><span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[0.65rem] text-body">{listing.conditionLabel}</span></div>
      <div className="flex items-center gap-2"><span className="text-lg font-bold">{donationOnly ? 'Free' : listing.pricePaise === null ? 'Price on request' : money.format(listing.pricePaise / 100)}</span>{discount > 0 && listing.originalPricePaise !== null && <><span className="text-xs text-muted-foreground line-through">{money.format(listing.originalPricePaise / 100)}</span><span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-semibold text-body">{discount}% OFF</span></>}</div>
      <div className="flex gap-2.5">{listing.modes.map((mode) => <Link key={mode} href={detailHref} className={`${action} ${mode === 'buy' ? 'bg-white text-black hover:bg-primary-hover' : 'border border-border hover:border-muted-foreground'}`}>{mode === 'buy' ? <><ShoppingCart size={15}/> Buy Now</> : mode === 'exchange' ? <><ArrowLeftRight size={15}/> Exchange</> : <><HandHeart size={15}/> Request Donation</>}</Link>)}</div>
    </div>
  </article>;
}
