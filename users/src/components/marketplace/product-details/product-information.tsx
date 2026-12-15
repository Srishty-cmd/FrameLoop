'use client';
import { Heart, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { MarketplaceListingDetail } from '@/types/marketplace.types';
import { PrescriptionDetails } from './prescription-details';
import { ProductActions } from './product-actions';
import { ProductSpecifications } from './product-specifications';
import { SellerInformation } from './seller-information';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export function ProductInformation({ product }: { product: MarketplaceListingDetail }) {
  const [feedback, setFeedback] = useState('');
  const donationOnly = product.modes.length === 1 && product.modes[0] === 'donation';
  const discount = product.pricePaise !== null && product.originalPricePaise !== null && product.originalPricePaise > product.pricePaise
    ? Math.round((1 - product.pricePaise / product.originalPricePaise) * 100) : null;
  const share = async () => {
    const shareData = { title: product.title, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(shareData.url); setFeedback('Product link copied.'); }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFeedback('Unable to share this link.');
    }
  };
  return <div className="flex min-w-0 flex-col gap-4 lg:py-1">
    <div className="flex items-start justify-between gap-4"><div className="min-w-0"><h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{product.title}</h1><p className="mt-1 text-sm text-muted-foreground">{product.brand}{product.model ? ` · ${product.model}` : ''} <span className="text-[0.65rem]">(seller-declared)</span></p></div><div className="flex shrink-0 gap-2"><button type="button" onClick={() => setFeedback('Wishlist persistence is planned for a later phase.')} aria-label="Save to wishlist" className="grid size-11 place-items-center rounded-full border border-border hover:bg-muted"><Heart size={18}/></button><button type="button" onClick={share} aria-label="Share product" className="grid size-11 place-items-center rounded-full border border-border hover:bg-muted"><Share2 size={18}/></button></div></div>
    {feedback && <p role="status" className="text-xs text-muted-foreground">{feedback}</p>}
    <div className="flex flex-wrap items-baseline gap-3"><p className="text-2xl font-bold">{donationOnly ? 'Free' : product.pricePaise === null ? 'Price on request' : money.format(product.pricePaise / 100)}</p>{discount !== null && <><p className="text-sm text-muted-foreground line-through">{money.format((product.originalPricePaise ?? 0) / 100)}</p><span className="rounded-full bg-input px-2 py-1 text-[0.65rem] font-semibold text-body">{discount}% OFF</span></>}</div>
    <div className="flex flex-wrap items-center gap-2 text-xs text-body"><span>{product.categoryLabel}</span><span aria-hidden>·</span><span>{product.conditionLabel}</span><span aria-hidden>·</span><span>Available</span></div>
    <ProductSpecifications product={product}/>
    <PrescriptionDetails product={product}/>
    <ProductActions product={product}/>
    <SellerInformation product={product}/>
  </div>;
}
