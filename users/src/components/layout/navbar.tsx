'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from './logo';

const planned = ['Exchange', 'Sell', 'Donate', 'About'];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-24 max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16">
        <Logo className="w-36 sm:w-40" />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          <Link href="/" aria-current="page" className="border-b border-white pb-2 text-sm text-white">Home</Link>
          {planned.map((item) => (
            <span key={item} title="Coming in Phase 2" aria-disabled="true" className="cursor-not-allowed text-sm text-muted-foreground">{item}</span>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <button type="button" disabled title="Marketplace search arrives in Phase 2" aria-label="Search, coming soon" className="grid size-11 cursor-not-allowed place-items-center text-muted-foreground"><SearchIcon /></button>
          <Link href="/login" className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/5">Sign In</Link>
          <Link href="/register" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-primary-hover">Get Started <span aria-hidden>→</span></Link>
        </div>
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Toggle navigation" className="grid size-11 place-items-center rounded-full border border-border text-white lg:hidden">
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Mobile navigation" className="mx-4 rounded-2xl border border-border bg-surface p-4 shadow-2xl lg:hidden">
          <Link href="/" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 font-semibold text-white">Home</Link>
          {planned.map((item) => <span key={item} className="block px-4 py-3 text-muted-foreground" aria-disabled="true">{item} <span className="text-xs">— coming soon</span></span>)}
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-4">
            <Link href="/login" className="grid min-h-11 place-items-center rounded-full border border-border text-sm font-semibold">Sign In</Link>
            <Link href="/register" className="grid min-h-11 place-items-center rounded-full bg-white text-sm font-semibold text-black">Get Started</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

function SearchIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>; }
function MenuIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M4 7h16M4 12h16M4 17h16"/></svg>; }
function CloseIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="m6 6 12 12M18 6 6 18"/></svg>; }
