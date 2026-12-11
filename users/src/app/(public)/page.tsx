import Link from 'next/link';
import { ArrowRight, Recycle, ScanSearch, ShieldCheck } from 'lucide-react';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const features = [
  {
    icon: Recycle,
    title: 'Buy, sell, exchange, donate',
    text: 'One account for every way to give eyewear another life. Marketplace features arrive in the next phases.',
  },
  {
    icon: ScanSearch,
    title: 'Explainable prescription matching',
    text: 'Upload a prescription and see exactly why a pair does or does not fit, field by field. No black box.',
  },
  {
    icon: ShieldCheck,
    title: 'Digital Eyewear Passport',
    text: 'Every pair carries a transparent history: condition, owners and what has (and has not) been verified.',
  },
];

const steps = [
  {
    n: '01',
    title: 'List or search',
    text: 'Sellers add photos and details; buyers filter by category, price and prescription fit.',
  },
  {
    n: '02',
    title: 'Match with confidence',
    text: 'AI reads your prescription document. Matching itself is deterministic, so you can always see the reasoning.',
  },
  {
    n: '03',
    title: 'Pass it on',
    text: 'Buy, exchange or donate. The Eyewear Passport records each hand-over.',
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 md:pt-24">
        <FadeIn>
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-primary">
            Circular eyewear for India
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] sm:text-5xl md:text-6xl">
            Good eyewear deserves a second life.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            FrameLoop is a marketplace for pre-owned spectacles, sunglasses and frames, with
            transparent prescription matching and a passport for every pair.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/register">
                Create free account <ArrowRight size={18} />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#how-it-works">How it works</Link>
            </Button>
          </div>
        </FadeIn>
      </section>

      <section className="border-y border-border bg-muted/50">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <Card key={title}>
              <CardHeader>
                <span className="mb-2 inline-flex size-10 items-center justify-center rounded-full bg-accent-soft text-primary">
                  <Icon size={20} aria-hidden />
                </span>
                <CardTitle>{title}</CardTitle>
                <CardDescription className="leading-relaxed">{text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-semibold sm:text-4xl">How it works</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="border-t-2 border-primary pt-4">
              <span className="font-display text-sm text-accent">{s.n}</span>
              <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="safety" className="scroll-mt-20 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold">Honest about what we can and can&apos;t verify</h2>
          <p className="mt-4 max-w-2xl text-primary-foreground/85">
            AI can read the text on a prescription document. It cannot certify lens power, medical
            suitability, UV protection or brand authenticity, and FrameLoop will never claim
            otherwise. Those details are always labelled as seller-declared. Consult a licensed
            optometrist before using prescription eyewear.
          </p>
        </div>
      </section>
    </>
  );
}
