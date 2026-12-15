import Link from 'next/link';
import { FileText } from 'lucide-react';
import type { MarketplaceListingDetail, PrescriptionEye } from '@/types/marketplace.types';

export function PrescriptionDetails({ product }: { product: MarketplaceListingDetail }) {
  if (!product.prescription) return null;
  return <section className="rounded-xl border border-border bg-input/60 p-3" aria-labelledby="rx-title"><div className="flex items-center justify-between gap-3"><h2 id="rx-title" className="flex items-center gap-2 text-xs font-semibold"><FileText size={14}/>Prescription (Rx)</h2><Link href={`/marketplace/${product.id}/prescription`} className="text-[0.65rem] text-body underline underline-offset-2">View Full Prescription</Link></div><p className="mt-1 text-[0.65rem] text-muted-foreground">Seller-declared prescription data</p><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><Eye label="Right Eye (OD)" eye={product.prescription.right}/><Eye label="Left Eye (OS)" eye={product.prescription.left}/></div><p className="mt-3 text-[0.62rem] leading-4 text-muted-foreground">An eye-care professional must confirm suitability and physical lens measurements before reuse.</p></section>;
}
function Eye({ label, eye }: { label: string; eye: PrescriptionEye }) { return <div><p className="text-[0.68rem] font-semibold text-body">{label}</p><p className="mt-1 text-[0.62rem] text-muted-foreground">SPH {eye.sph ?? 'Unknown'} · CYL {eye.cyl ?? 'Unknown'} · AXIS {eye.axis === null ? 'Unknown' : `${eye.axis}°`}</p></div>; }
