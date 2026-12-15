'use client';
import { ArrowLeftRight, HandHeart, ShoppingCart } from 'lucide-react';
import type { MarketplaceListingDetail } from '@/types/marketplace.types';

export function ProductActions({ product }: { product: MarketplaceListingDetail }) {
  return <div className={`grid gap-3 ${product.modes.length > 1 ? 'sm:grid-cols-2' : ''}`}>{product.modes.map((mode) => { const Icon = mode === 'buy' ? ShoppingCart : mode === 'exchange' ? ArrowLeftRight : HandHeart; return <button key={mode} type="button" disabled title="This transaction workflow is planned for a later phase" className={`flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold opacity-60 ${mode === 'buy' ? 'bg-white text-black' : 'border border-border bg-transparent text-white'}`}><Icon size={16}/>{mode === 'buy' ? 'Buy Now' : mode === 'exchange' ? 'Offer Exchange' : 'Request Donation'} <span className="text-[0.6rem]">Pending</span></button>; })}</div>;
}
