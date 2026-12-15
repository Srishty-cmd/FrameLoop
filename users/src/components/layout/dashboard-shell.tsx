import { CustomerLayout } from './customer-layout';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return <CustomerLayout>{children}</CustomerLayout>;
}
