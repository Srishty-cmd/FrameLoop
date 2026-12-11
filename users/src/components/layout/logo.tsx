import Link from 'next/link';

/** PLACEHOLDER: plain text wordmark. The final logo is pending design approval. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`font-semibold ${className}`} aria-label="FrameLoop home">
      FrameLoop
    </Link>
  );
}
