'use client';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { MarketplaceSort } from '@/types/marketplace.types';

export function MarketplaceToolbar({ total, applied, sort, searchActive, onFilters, onSort }: { total: number; applied: number; sort: MarketplaceSort; searchActive: boolean; onFilters: () => void; onSort: (sort: MarketplaceSort) => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs font-semibold text-body" aria-live="polite">{total.toLocaleString('en-IN')} {total === 1 ? 'item' : 'items'} found</p>
    <div className="flex min-h-10 items-center rounded-full border border-border bg-surface text-xs">
      <button type="button" onClick={onFilters} className="flex min-h-10 items-center gap-2 rounded-l-full px-4 hover:bg-muted"><SlidersHorizontal size={14}/>Filters{applied > 0 && <span className="grid size-5 place-items-center rounded-full bg-white text-[0.65rem] font-bold text-black">{applied}</span>}</button>
      <span className="h-5 w-px bg-border" aria-hidden />
      <label className="relative flex min-h-10 items-center gap-1 px-3"><span className="text-muted-foreground">Sort:</span><select value={sort} onChange={(e) => onSort(e.target.value as MarketplaceSort)} className="appearance-none bg-transparent py-2 pr-5 font-medium outline-none"><option className="bg-surface" value="latest">Latest</option><option className="bg-surface" value="price-asc">Price: Low to High</option><option className="bg-surface" value="price-desc">Price: High to Low</option>{searchActive && <option className="bg-surface" value="relevance">Relevance</option>}</select><ChevronDown size={13} className="pointer-events-none absolute right-3"/></label>
    </div></div>;
}
