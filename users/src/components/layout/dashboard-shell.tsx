'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LayoutDashboard, LogOut, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const nav = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'Profile', icon: UserIcon },
];

/** Client-side route guard (UX). The API independently rejects unauthenticated requests. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { status, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === 'guest') router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  if (status !== 'authenticated') {
    return (
      <div
        className="mx-auto max-w-5xl space-y-4 p-8"
        aria-busy="true"
        aria-label="Loading your dashboard"
      >
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-surface md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-4 md:block md:space-y-8 md:p-6">
          <Logo />
          <nav aria-label="Dashboard" className="flex gap-1 md:flex-col">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2 rounded-md px-3 text-sm',
                  pathname === href
                    ? 'bg-muted font-medium text-primary'
                    : 'text-muted-foreground hover:bg-muted',
                )}
              >
                <Icon size={18} aria-hidden /> {label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>
      <div>
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-8">
          <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await logout();
              router.replace('/');
            }}
          >
            <LogOut size={16} aria-hidden /> Log out
          </Button>
        </header>
        <main className="mx-auto max-w-4xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
