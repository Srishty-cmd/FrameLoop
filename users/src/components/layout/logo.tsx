import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('inline-flex items-center text-white transition-opacity hover:opacity-80', className)} aria-label="FrameLoop home">
      <Image src="/branding/frameloop-logo.svg" alt="" width={184} height={40} priority />
    </Link>
  );
}
