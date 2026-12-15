'use client';
import { useState } from 'react';
import type { MarketplaceListingDetail } from '@/types/marketplace.types';

export function SellerInformation({ product }: { product: MarketplaceListingDetail }) {
  const [notice, setNotice] = useState('');
  return <details className="border-t border-border pt-4"><summary className="cursor-pointer text-sm font-semibold">Additional details</summary><div className="mt-4 grid gap-3 text-xs text-body"><Detail label="Description" value={product.description}/><Detail label="Condition disclosure" value={product.conditionNotes}/><Detail label="Accessories" value={product.accessories}/><Detail label="Delivery" value={product.deliveryOptions}/><Detail label="Seller" value={`${product.seller.displayName}${product.seller.city ? ` · ${product.seller.city}` : ''}`}/><button type="button" onClick={() => setNotice('Reporting is planned for a later phase.')} className="w-fit text-[0.68rem] text-muted-foreground underline underline-offset-2">Report listing</button>{notice && <p role="status" className="text-[0.68rem] text-muted-foreground">{notice}</p>}</div></details>;
}
function Detail({ label, value }: { label: string; value: string | null }) { return <div><p className="text-muted-foreground">{label}</p><p className="mt-1 leading-5">{value ?? 'Not provided'}</p></div>; }
