'use client';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { Logo } from './logo';

const links = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#safety', label: 'Safety' },
];

export function Navbar() {
  const { status, user } = useAuth();
  const [open, setOpen] = useState(false);

  const actions =
    status === 'authenticated' ? (
      <Button asChild size="sm">
        <Link href="/dashboard">Dashboard{user ? `: ${user.fullName.split(' ')[0]}` : ''}</Link>
      </Button>
    ) : status === 'guest' ? (
      <>
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">Sign up</Link>
        </Button>
      </>
    ) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">{actions}</div>
        <button
          className="inline-flex size-11 items-center justify-center rounded-md md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-background px-4 pb-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col py-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-3 text-base"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex gap-2">{actions}</div>
        </div>
      )}
    </header>
  );
}
