import { Info } from 'lucide-react';
import type { MarketplaceListingDetail } from '@/types/marketplace.types';

export function ProductSpecifications({ product }: { product: MarketplaceListingDetail }) {
  const specs = [
    ['Frame material', product.frameMaterial], ['Frame shape', product.frameShape],
    ['Frame size', product.frameSize], ['Lens type', product.lensType], ['Colour', product.colour], ['Model', product.model],
  ].filter(([, value]) => value);
  return <section className="border-t border-border pt-4" aria-labelledby="specifications-title"><h2 id="specifications-title" className="sr-only">Product specifications</h2><dl className="grid gap-2.5 text-xs">{specs.map(([label, value]) => <div key={label} className="grid grid-cols-[8.5rem_1fr] gap-3"><dt className="flex items-center gap-1 text-muted-foreground">{label}{label === 'Frame size' && <span title="Lens width – bridge width – temple length"><Info size={12}/><span className="sr-only">Measurements are lens width, bridge width, and temple length.</span></span>}</dt><dd className="text-body">{value}</dd></div>)}</dl></section>;
}
