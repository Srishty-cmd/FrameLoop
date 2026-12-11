import Link from 'next/link';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 ${className}`}
      aria-label="FrameLoop home"
    >
      <svg width="30" height="18" viewBox="0 0 30 18" fill="none" aria-hidden>
        <circle cx="8" cy="9" r="6.5" stroke="var(--primary)" strokeWidth="2" />
        <circle cx="22" cy="9" r="6.5" stroke="var(--primary)" strokeWidth="2" />
        <path d="M14.5 8.5h1" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">FrameLoop</span>
    </Link>
  );
}
