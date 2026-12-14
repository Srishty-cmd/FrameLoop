import { Navbar } from '@/components/layout/navbar';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-background">
      <Navbar />
      <main id="main">{children}</main>
    </div>
  );
}
