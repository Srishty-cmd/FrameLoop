import Image from 'next/image';
import Link from 'next/link';

export function LandingHero() {
  return (
    <section className="relative flex min-h-dvh items-center overflow-hidden px-6 pb-12 pt-28 sm:px-10 lg:px-16 lg:pb-8 lg:pt-24">
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-10 lg:grid-cols-[46%_54%]">
        <div className="relative z-10 animate-fade-up py-8 lg:py-0">
          <p className="mb-6 text-[0.7rem] font-semibold tracking-[0.35em] text-body">BUY · EXCHANGE · SELL · DONATE</p>
          <h1 className="max-w-2xl text-[clamp(2.7rem,4.7vw,4.7rem)] font-semibold leading-[0.98] text-white">
            <span className="sm:whitespace-nowrap">Exchange &amp; Reuse</span><br/><span className="text-muted-foreground">Your Eyewear</span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-body sm:text-lg">Give your frames a longer life. Exchange, sell or donate quality eyewear and be part of a more sustainable style cycle.</p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link href="/register" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-7 text-sm font-bold text-black transition hover:bg-primary-hover">Start Exchanging <span aria-hidden>→</span></Link>
            <button type="button" disabled title="The marketplace guide arrives in Phase 2" className="inline-flex min-h-12 cursor-not-allowed items-center gap-3 rounded-full px-2 text-sm font-semibold text-muted-foreground"><span className="grid size-10 place-items-center rounded-full border border-white/30" aria-hidden>i</span> How It Works <span className="sr-only">— coming soon</span></button>
          </div>
        </div>
        <div className="relative min-h-[360px] animate-reveal sm:min-h-[480px] lg:aspect-[5/4] lg:min-h-0">
          <Image src="/images/landing/eyewear-hero.webp" alt="Glossy black eyeglasses on a dark stone pedestal" fill priority quality={90} sizes="(max-width: 1024px) 100vw, 55vw" className="blend-edges object-cover object-right [--fade-r:6%]" />
        </div>
      </div>
    </section>
  );
}
