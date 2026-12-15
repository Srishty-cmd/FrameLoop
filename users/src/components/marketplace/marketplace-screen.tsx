'use client';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMarketplace } from '@/hooks/use-marketplace';
import type { ListingCondition, ListingMode, MarketplaceCategory, MarketplaceParams, MarketplaceSort } from '@/types/marketplace.types';
import { CategoryNavigation } from './category-navigation';
import { FilterPanel } from './filter-panel';
import { MarketplaceEmptyState } from './marketplace-empty-state';
import { MarketplaceSearch } from './marketplace-search';
import { MarketplaceToolbar } from './marketplace-toolbar';
import { ProductCard } from './product-card';
import { ProductGridSkeleton } from './product-skeleton';

const categories = ['rx-spectacles','rx-sunglasses','sunglasses','frames','fashion-eyewear'] as const;
const sorts = ['latest','price-asc','price-desc','relevance'] as const;
const conditions = ['A','B','C','D'] as const;
const modes = ['buy','exchange','donation'] as const;
const filterKeys = ['brand','minPrice','maxPrice','condition','frameShape','frameSize','lensType','mode'] as const;

export function MarketplaceScreen() {
  const searchParams = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const query = searchParams.toString();
  const current = useMemo(() => readParams(new URLSearchParams(query)), [query]);
  const [filterOpen, setFilterOpen] = useState(false);
  const update = useCallback((changes: Partial<MarketplaceParams>) => { const next = new URLSearchParams(query); Object.entries(changes).forEach(([key, value]) => value === undefined || value === '' ? next.delete(key) : next.set(key, String(value))); next.delete('focus'); if (!('page' in changes)) next.delete('page'); router.replace(`${pathname}${next.size ? `?${next}` : ''}`, { scroll: false }); }, [pathname, query, router]);
  useEffect(() => { if (searchParams.get('focus') === 'search') document.getElementById('marketplace-search')?.focus(); }, [searchParams]);
  const params = useMemo(() => ({ ...current, limit: 12 }), [current]);
  const result = useMarketplace(params);
  const applied = filterKeys.filter((key) => current[key] !== undefined).length;
  const hasCriteria = Boolean(current.q || current.category || applied);

  function clearAll() { router.replace(pathname, { scroll: false }); setFilterOpen(false); }
  const filters = Object.fromEntries(filterKeys.map((key) => [key, current[key]]));

  return <section className="mx-auto max-w-[1500px] space-y-5">
    <SearchController key={current.q ?? ''} initial={current.q ?? ''} onSearch={(q) => update({ q: q || undefined, page: undefined })}/>
    <CategoryNavigation selected={current.category} onSelect={(category) => update({ category, page: undefined })}/>
    <MarketplaceToolbar total={result.data?.pagination.total ?? 0} applied={applied} sort={current.sort ?? 'latest'} searchActive={Boolean(current.q)} onFilters={() => setFilterOpen(true)} onSort={(sort) => update({ sort, page: undefined })}/>
    {filterOpen && (
      <FilterPanel initial={filters} onClose={() => setFilterOpen(false)} onClear={clearAll} onApply={(values) => { update({ ...values, page: undefined }); setFilterOpen(false); }}/>
    )}
    {result.status === 'loading' && <ProductGridSkeleton/>}
    {result.status === 'error' && <div role="alert" className="grid min-h-72 place-items-center rounded-2xl border border-border bg-surface p-8 text-center"><div><p className="font-semibold">Marketplace unavailable</p><p className="mt-2 text-sm text-muted-foreground">{result.error}</p><button type="button" onClick={result.retry} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black"><RotateCcw size={15}/>Retry</button></div></div>}
    {result.status === 'success' && result.data && (result.data.items.length ? <><div className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 xl:grid-cols-3">{result.data.items.map((listing) => <ProductCard key={listing.id} listing={listing}/>)}</div><Pagination page={result.data.pagination.page} totalPages={result.data.pagination.totalPages} onPage={(page) => update({ page })}/></> : <MarketplaceEmptyState filtered={hasCriteria} onClear={clearAll}/>)}
  </section>;
}

function SearchController({ initial, onSearch }: { initial: string; onSearch: (value: string) => void }) {
  const [value, setValue] = useState(initial);
  useEffect(() => { if (value === initial) return; const timer = window.setTimeout(() => onSearch(value), 350); return () => window.clearTimeout(timer); }, [initial, onSearch, value]);
  return <MarketplaceSearch value={value} onChange={setValue} pending={value !== initial}/>;
}

function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) { if (totalPages <= 1) return null; return <nav aria-label="Marketplace pages" className="flex items-center justify-center gap-3 pt-2"><button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="grid size-10 place-items-center rounded-full border border-border disabled:opacity-30" aria-label="Previous page"><ChevronLeft size={18}/></button><span className="text-xs text-muted-foreground">Page {page} of {totalPages}</span><button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)} className="grid size-10 place-items-center rounded-full border border-border disabled:opacity-30" aria-label="Next page"><ChevronRight size={18}/></button></nav>; }

function readParams(input: URLSearchParams): MarketplaceParams {
  const category = input.get('category'); const sort = input.get('sort'); const condition = input.get('condition'); const mode = input.get('mode');
  const number = (key: string) => { const raw = input.get(key); if (raw === null || raw.trim() === '') return undefined; const value = Number(raw); return Number.isInteger(value) && value >= 0 ? value : undefined; };
  const text = (key: string) => input.get(key)?.slice(0, 120) || undefined;
  const q = text('q');
  return { q, category: categories.includes(category as MarketplaceCategory) ? category as MarketplaceCategory : undefined, brand: text('brand'), condition: conditions.includes(condition as ListingCondition) ? condition as ListingCondition : undefined, frameShape: text('frameShape'), frameSize: text('frameSize'), lensType: text('lensType'), mode: modes.includes(mode as ListingMode) ? mode as ListingMode : undefined, minPrice: number('minPrice'), maxPrice: number('maxPrice'), sort: sorts.includes(sort as MarketplaceSort) && (sort !== 'relevance' || q) ? sort as MarketplaceSort : 'latest', page: Math.max(1, number('page') ?? 1) };
}
