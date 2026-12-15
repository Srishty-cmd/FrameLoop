import { redirect } from 'next/navigation';

/** The Phase 1 placeholder dashboard is retired: the Marketplace is the customer home. Kept so old links still work. */
export default function DashboardRedirect() {
  redirect('/marketplace');
}
