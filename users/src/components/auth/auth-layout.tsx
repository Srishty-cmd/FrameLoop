import Image from 'next/image';
import { Logo } from '@/components/layout/logo';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-2">
      <section className="relative hidden min-h-dvh overflow-hidden lg:block" aria-label="FrameLoop eyewear">
        <Image src="/images/auth/eyewear-auth.webp" alt="Black eyeglasses displayed on a stone pedestal" fill priority sizes="50vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/30" />
        <Logo className="absolute left-12 top-10 z-10 w-40" />
        <div className="absolute left-12 top-[24%] z-10 max-w-md animate-fade-up xl:left-16">
          <h2 className="text-4xl font-semibold leading-[1.05] text-white xl:text-5xl">Exchange &amp; Reuse<br/><span className="text-muted-foreground">Your Eyewear</span></h2>
          <p className="mt-5 max-w-xs text-sm leading-6 text-body">Give your frames a longer life with FrameLoop.</p>
        </div>
      </section>
      <section className="relative flex min-h-dvh items-center justify-center px-5 py-10 sm:px-8">
        <Logo className="absolute left-5 top-6 w-36 sm:left-8 lg:hidden" />
        <div className="w-full max-w-[480px] pt-16 lg:pt-0">{children}</div>
      </section>
    </main>
  );
}
