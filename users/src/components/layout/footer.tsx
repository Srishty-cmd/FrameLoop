import Link from 'next/link';
import { Logo } from './logo';

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            A circular marketplace for pre-owned eyewear in India. Academic portfolio project:
            synthetic data and simulated payments only.
          </p>
        </div>
        <nav aria-label="Footer" className="space-y-2 text-sm">
          <p className="font-medium">Explore</p>
          <Link className="block text-muted-foreground hover:text-foreground" href="/#how-it-works">
            How it works
          </Link>
          <Link className="block text-muted-foreground hover:text-foreground" href="/#safety">
            Safety &amp; limits
          </Link>
          <Link className="block text-muted-foreground hover:text-foreground" href="/register">
            Create an account
          </Link>
        </nav>
        <p className="text-xs leading-relaxed text-muted-foreground">
          FrameLoop is not a medical device and does not certify lens power, medical suitability, UV
          protection or brand authenticity. Consult a licensed optometrist before using prescription
          eyewear.
        </p>
      </div>
    </footer>
  );
}
