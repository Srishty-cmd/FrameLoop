'use client';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { AuthCard } from './auth-card';
import { Field } from './field';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { validatePassword } from '@/lib/auth-validation';

export function ResetPasswordForm() {
  const hashValue = useSyncExternalStore(() => () => undefined, () => window.location.hash, () => '');
  const hash = new URLSearchParams(hashValue.slice(1));
  const token = hash.get('access_token');
  const linkError = !token || hash.get('type') !== 'recovery';
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password'));
    const confirm = String(data.get('confirmPassword'));
    const validation = validatePassword(password);
    if (validation || password !== confirm) {
      setError(validation ?? 'Passwords do not match.');
      return;
    }
    if (!token) return;
    setPending(true);
    setError(null);
    try {
      await api('/auth/reset-password', { method: 'POST', body: { accessToken: token, password } });
      setDone(true);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Unable to reset your password.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title="Reset Password" description="Choose a strong new password for your account." footer={<Link href="/login" className="font-medium text-white underline underline-offset-4">Back to Sign In</Link>}>
      {done ? <Alert variant="success">Your password has been changed. You can now sign in.</Alert> : linkError ? <Alert variant="error">This reset link is invalid or has expired. Request a new link.</Alert> : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}
          <Field id="password" label="New password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." />
          <Field id="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" required />
          <Button type="submit" className="w-full" disabled={pending || !token}>{pending ? 'Resetting…' : 'Reset Password'}</Button>
        </form>
      )}
    </AuthCard>
  );
}
