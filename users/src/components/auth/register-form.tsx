'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthCard } from '@/components/auth/auth-card';
import { Field } from '@/components/auth/field';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useGuestOnly } from '@/hooks/use-guest-only';
import { validatePassword } from '@/lib/auth-validation';

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<ApiError | string | null>(null);
  const [pending, setPending] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const isGuest = useGuestOnly();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setClientError(null);
    setPending(true);
    const d = new FormData(e.currentTarget);
    const password = String(d.get('password'));
    const passwordError = validatePassword(password);
    if (passwordError) {
      setClientError(passwordError);
      setPending(false);
      return;
    }
    try {
      const res = await register({
        fullName: String(d.get('fullName')),
        email: String(d.get('email')),
        password,
      });
      if (res.emailConfirmationRequired) router.replace(`/verify-email?email=${encodeURIComponent(String(d.get('email')))}`);
      else router.replace('/marketplace');
    } catch (err) {
      setError(err instanceof ApiError ? err : 'Something went wrong');
    } finally {
      setPending(false);
    }
  }

  const api = error instanceof ApiError ? error : null;
  const displayError = clientError ?? (typeof error === 'string' ? error : error?.message);
  if (!isGuest) return <div className="h-96 animate-pulse rounded-[1.4rem] bg-surface" aria-label="Loading" />;
  return (
    <AuthCard
      title="Create Account"
      description="Join FrameLoop and start your eyewear journey."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {displayError && <Alert variant="error">{displayError}</Alert>}
        <Field
          id="fullName"
          label="Full name"
          autoComplete="name"
          required
          maxLength={100}
          error={api?.fieldError('fullName')}
        />
        <Field
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          required
          error={api?.fieldError('email')}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          hint="At least 8 characters, with a letter and a number."
          error={api?.fieldError('password')}
        />
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-muted-foreground">
          <input type="checkbox" name="terms" required className="mt-1 size-4 rounded border-border accent-white" />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? 'Creating account…' : 'Create Account'}
        </Button>
      </form>
    </AuthCard>
  );
}
