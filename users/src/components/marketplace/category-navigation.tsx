'use client';
import { Glasses, Sparkles } from 'lucide-react';
import type { MarketplaceCategory } from '@/types/marketplace.types';

const categories: { label: string; value?: MarketplaceCategory }[] = [
  { label: 'All Eyewear' }, { label: 'Spectacles', value: 'rx-spectacles' }, { label: 'Sunglasses', value: 'sunglasses' },
  { label: 'Prescription Sunglasses', value: 'rx-sunglasses' }, { label: 'Optical Frames', value: 'frames' }, { label: 'Fashion Eyewear', value: 'fashion-eyewear' },
];

export function CategoryNavigation({ selected, onSelect }: { selected?: MarketplaceCategory; onSelect: (value?: MarketplaceCategory) => void }) {
  return <nav aria-label="Eyewear categories" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"><div className="flex min-w-max gap-2 pb-1">
    {categories.map(({ label, value }, index) => { const active = selected === value; const Icon = index === categories.length - 1 ? Sparkles : Glasses; return <button key={label} type="button" onClick={() => onSelect(value)} aria-pressed={active} className={`flex min-h-9 items-center gap-2 rounded-full border px-4 text-xs font-medium transition ${active ? 'border-white bg-white text-black' : 'border-border bg-surface text-body hover:border-muted-foreground'}`}><Icon size={14}/>{label}</button>; })}
  </div></nav>;
}
