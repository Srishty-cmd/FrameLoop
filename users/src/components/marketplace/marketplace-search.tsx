'use client';
import { ScanSearch, Search, X } from 'lucide-react';
import Link from 'next/link';

export function MarketplaceSearch({ value, onChange, pending }: { value: string; onChange: (value: string) => void; pending: boolean }) {
  return <div className="flex flex-col gap-3 sm:flex-row">
    <label className="relative flex min-h-12 flex-1 items-center rounded-full border border-border bg-input focus-within:border-muted-foreground">
      <span className="sr-only">Search marketplace</span><Search className="ml-4 text-muted-foreground" size={18}/>
      <input id="marketplace-search" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Search by brand, model or eyewear" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground"/>
      {pending && <span className="mr-4 size-4 animate-spin rounded-full border-2 border-muted-foreground border-t-white" aria-label="Searching"/>}
      {!pending && value && <button type="button" onClick={() => onChange('')} className="mr-2 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-white" aria-label="Clear search"><X size={16}/></button>}
    </label>
    <Link href="/prescription-match" className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium hover:border-muted-foreground">
      <ScanSearch size={17}/> Prescription Match <span className="rounded-md border border-border px-1.5 py-0.5 text-[0.6rem] font-bold">AI</span>
    </Link>
  </div>;
}
