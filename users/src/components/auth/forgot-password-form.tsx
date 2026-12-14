'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AuthCard } from './auth-card';
import { Field } from './field';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const email = String(new FormData(event.currentTarget).get('email'));
    try {
      await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setSent(true);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Unable to send the reset email.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title="Forgot Password" description="We’ll send you a secure link to choose a new password." footer={<Link href="/login" className="font-medium text-white underline underline-offset-4">Back to Sign In</Link>}>
      {sent ? <Alert variant="success">If an account exists for that email, a reset link is on its way.</Alert> : (
        <form onSubmit={onSubmit} className="space-y-5">
          {error && <Alert variant="error">{error}</Alert>}
          <Field id="email" label="Email address" type="email" autoComplete="email" required />
          <Button type="submit" className="w-full" disabled={pending}>{pending ? 'Sending…' : 'Send Reset Link'}</Button>
        </form>
      )}
    </AuthCard>
  );
}
