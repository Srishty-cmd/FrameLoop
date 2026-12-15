'use client';
import Link from 'next/link';
import { Bell, ChevronDown, Menu, Search, UserRound, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { customerNavigation, settingsNavigation, type CustomerNavigationItem } from '@/config/customer-navigation';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

export function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { status, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (status === 'guest') router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [pathname, router, status]);

  if (status !== 'authenticated') {
    return <div className="min-h-dvh bg-background p-8" aria-busy="true" aria-label="Loading your account"><div className="h-16 animate-pulse rounded-2xl bg-surface" /></div>;
  }

  const initials = user?.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'FL';
  const signOut = async () => { await logout(); router.replace('/'); };

  return (
    <div className="min-h-dvh bg-background text-foreground lg:pl-[88px]">
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-16 flex-col items-center rounded-[1.35rem] border border-white/5 bg-surface-secondary py-3 shadow-[0_12px_40px_rgba(0,0,0,.22)] lg:flex" aria-label="Customer navigation">
        <nav className="flex w-full flex-1 flex-col items-center gap-1">
          {customerNavigation.map((item) => <RailItem key={item.href} item={item} pathname={pathname} />)}
        </nav>
        <RailItem item={settingsNavigation} pathname={pathname} />
      </aside>

      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/5 bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
        <Logo className="w-36" />
        <div className="flex items-center gap-1.5">
          <Link href="/marketplace?focus=search" aria-label="Search marketplace" title="Search marketplace" className="grid size-10 place-items-center rounded-full text-muted-foreground transition hover:bg-surface hover:text-white"><Search size={18} /></Link>
          <button type="button" disabled aria-label="Notifications, coming soon" title="Notifications arrive in a later phase" className="grid size-10 cursor-not-allowed place-items-center rounded-full text-muted-foreground"><Bell size={18} /></button>
          <div className="relative">
            <button type="button" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen} aria-haspopup="menu" className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-1.5 pr-3 text-sm">
              <span className="grid size-8 place-items-center rounded-full bg-white text-xs font-bold text-black" aria-hidden>{initials}</span>
              <ChevronDown size={14} className="text-muted-foreground" />
              <span className="sr-only">Open account menu</span>
            </button>
            {profileOpen && (
              <div role="menu" className="absolute right-0 mt-2 w-52 rounded-2xl border border-border bg-surface p-2 shadow-2xl">
                <p className="truncate px-3 py-2 text-xs text-muted-foreground">{user?.email}</p>
                <Link role="menuitem" href="/dashboard/profile" onClick={() => setProfileOpen(false)} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm hover:bg-muted"><UserRound size={16}/> My Profile</Link>
                <Link role="menuitem" href="/settings" onClick={() => setProfileOpen(false)} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm hover:bg-muted">Account Settings</Link>
                <button role="menuitem" type="button" onClick={signOut} className="flex min-h-10 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-muted">Logout</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="min-w-0 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-8">{children}</main>

      <nav className="fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around rounded-2xl border border-border bg-surface/95 px-1 shadow-2xl backdrop-blur lg:hidden" aria-label="Mobile customer navigation">
        {customerNavigation.slice(0, 4).map((item) => <MobileItem key={item.href} item={item} pathname={pathname} />)}
        <button type="button" onClick={() => setMoreOpen((value) => !value)} aria-expanded={moreOpen} className="flex min-w-14 flex-col items-center gap-1 text-[0.65rem] text-muted-foreground"><Menu size={19} /><span>More</span></button>
      </nav>
      {moreOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 p-4 lg:hidden" role="dialog" aria-modal="true" aria-label="More navigation">
          <div className="absolute inset-x-4 bottom-4 rounded-3xl border border-border bg-surface p-4">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">More</h2><button type="button" onClick={() => setMoreOpen(false)} aria-label="Close menu" className="grid size-10 place-items-center"><X size={20}/></button></div>
            <div className="grid grid-cols-3 gap-2">
              {[...customerNavigation.slice(4), settingsNavigation].map((item) => <MobileItem key={item.href} item={item} pathname={pathname} onClick={() => setMoreOpen(false)} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function isActive(pathname: string, href: string) { return pathname === href || (href !== '/dashboard' && pathname.startsWith(`${href}/`)); }
function RailItem({ item, pathname }: { item: CustomerNavigationItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  return <Link href={item.href} title={item.label} aria-label={item.label} aria-current={active ? 'page' : undefined} className={cn('grid size-11 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-white', active && 'bg-white text-black hover:bg-white hover:text-black')}><item.icon size={19} strokeWidth={1.8}/></Link>;
}
function MobileItem({ item, pathname, onClick }: { item: CustomerNavigationItem; pathname: string; onClick?: () => void }) {
  const active = isActive(pathname, item.href);
  return <Link href={item.href} onClick={onClick} aria-current={active ? 'page' : undefined} className={cn('flex min-h-12 min-w-14 flex-col items-center justify-center gap-1 rounded-xl text-[0.65rem] text-muted-foreground', active && 'bg-white text-black')}><item.icon size={18}/><span>{item.label.replace('My ', '')}</span></Link>;
}
