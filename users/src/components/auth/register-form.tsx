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

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<ApiError | string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const d = new FormData(e.currentTarget);
    try {
      const res = await register({
        fullName: String(d.get('fullName')),
        email: String(d.get('email')),
        password: String(d.get('password')),
      });
      if (res.emailConfirmationRequired) setConfirmEmail(true);
      else router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err : 'Something went wrong');
    } finally {
      setPending(false);
    }
  }

  if (confirmEmail) {
    return (
      <AuthCard
        title="Check your inbox"
        description="We sent you a confirmation link."
        footer={
          <Link href="/login" className="font-medium text-primary hover:underline">
            Back to log in
          </Link>
        }
      >
        <Alert variant="success">Confirm your email address, then log in to continue.</Alert>
      </AuthCard>
    );
  }

  const api = error instanceof ApiError ? error : null;
  return (
    <AuthCard
      title="Create your account"
      description="One account to buy, sell, exchange and donate."
      footer={
        <>
          Already registered?{' '}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {error && (
          <Alert variant="error">{typeof error === 'string' ? error : error.message}</Alert>
        )}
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
          label="Email"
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
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  );
}
