import { FullPrescription } from '@/components/marketplace/product-details/full-prescription';
export default async function PrescriptionPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <FullPrescription id={id}/>; }
