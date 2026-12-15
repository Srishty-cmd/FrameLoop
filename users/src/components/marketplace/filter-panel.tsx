'use client';
import { X } from 'lucide-react';
import { useState } from 'react';
import type { MarketplaceParams } from '@/types/marketplace.types';

const fieldClass = 'min-h-11 w-full rounded-xl border border-border bg-input px-3 text-sm outline-none focus:border-muted-foreground';
type Filters = Pick<MarketplaceParams, 'brand'|'minPrice'|'maxPrice'|'condition'|'frameShape'|'frameSize'|'lensType'|'mode'>;

export function FilterPanel({ initial, onClose, onApply, onClear }: { initial: Filters; onClose: () => void; onApply: (filters: Filters) => void; onClear: () => void }) {
  const [filters, setFilters] = useState(initial);
  const set = (key: keyof Filters, value: string) => setFilters((current) => ({ ...current, [key]: key === 'minPrice' || key === 'maxPrice' ? (value ? Math.round(Number(value) * 100) : undefined) : value || undefined }));
  return <div className="fixed inset-0 z-50 bg-black/70" role="dialog" aria-modal="true" aria-labelledby="filters-title" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div className="absolute inset-y-0 right-0 w-full max-w-md overflow-y-auto border-l border-border bg-surface p-5 shadow-2xl">
      <div className="mb-6 flex items-center justify-between"><h2 id="filters-title" className="text-xl font-semibold">Filters</h2><button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-muted" aria-label="Close filters"><X size={20}/></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand"><input className={fieldClass} value={filters.brand ?? ''} onChange={(e) => set('brand', e.target.value)} /></Field>
        <Field label="Condition"><select className={fieldClass} value={filters.condition ?? ''} onChange={(e) => set('condition', e.target.value)}><option value="">Any</option><option value="A">Like New</option><option value="B">Great</option><option value="C">Good</option><option value="D">Fair</option></select></Field>
        <Field label="Minimum price (₹)"><input type="number" min="0" className={fieldClass} value={filters.minPrice === undefined ? '' : filters.minPrice / 100} onChange={(e) => set('minPrice', e.target.value)} /></Field>
        <Field label="Maximum price (₹)"><input type="number" min="0" className={fieldClass} value={filters.maxPrice === undefined ? '' : filters.maxPrice / 100} onChange={(e) => set('maxPrice', e.target.value)} /></Field>
        <Field label="Frame shape"><input className={fieldClass} value={filters.frameShape ?? ''} onChange={(e) => set('frameShape', e.target.value)} /></Field>
        <Field label="Frame size"><input className={fieldClass} value={filters.frameSize ?? ''} onChange={(e) => set('frameSize', e.target.value)} /></Field>
        <Field label="Lens type"><input className={fieldClass} value={filters.lensType ?? ''} onChange={(e) => set('lensType', e.target.value)} /></Field>
        <Field label="Listing type"><select className={fieldClass} value={filters.mode ?? ''} onChange={(e) => set('mode', e.target.value)}><option value="">Any</option><option value="buy">Buy</option><option value="exchange">Exchange</option><option value="donation">Donation</option></select></Field>
      </div>
      <div className="mt-8 flex gap-3"><button type="button" onClick={onClear} className="min-h-11 flex-1 rounded-full border border-border text-sm font-semibold hover:bg-muted">Clear All</button><button type="button" onClick={() => onApply(filters)} className="min-h-11 flex-1 rounded-full bg-white text-sm font-semibold text-black hover:bg-primary-hover">Apply Filters</button></div>
    </div>
  </div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-xs text-muted-foreground"><span>{label}</span>{children}</label>; }
