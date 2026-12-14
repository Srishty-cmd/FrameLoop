import Link from 'next/link';
import { Button } from '@/components/ui/button';

/** PLACEHOLDER landing page. The final landing page design is pending approval. */
export default function LandingPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-semibold">FrameLoop</h1>
      <p className="max-w-xl text-muted-foreground">
        Pre-owned eyewear marketplace for India. Placeholder page for Phase 1 testing; marketplace
        features arrive in later phases.
      </p>
      <div className="flex gap-2">
        <Button asChild>
          <Link href="/register">Create account</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    </section>
  );
}
