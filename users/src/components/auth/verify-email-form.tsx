'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { AuthCard } from './auth-card';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';

export function VerifyEmailForm() {
  const email = useSearchParams().get('email') ?? '';
  const hashValue = useSyncExternalStore(() => () => undefined, () => window.location.hash, () => '');
  const hash = new URLSearchParams(hashValue.slice(1));
  const verified = hash.get('type') === 'signup' && !!hash.get('access_token');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function resend() {
    if (!email || cooldown) return;
    setPending(true);
    setMessage(null);
    try {
      await api('/auth/resend-verification', { method: 'POST', body: { email } });
      setMessage('A new verification email has been sent.');
      setCooldown(60);
    } catch (reason) {
      setMessage(reason instanceof ApiError ? reason.message : 'Unable to resend the email.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title={verified ? 'Email Verified' : 'Verify Your Email'} description={verified ? 'Your email address has been confirmed.' : 'Open the confirmation link we sent to your inbox.'} footer={<Link href="/login" className="font-medium text-white underline underline-offset-4">Back to Sign In</Link>}>
      {verified ? <Alert variant="success">You can now sign in to your FrameLoop account.</Alert> : (
        <div className="space-y-5">
          <p className="text-sm leading-6 text-body">{email ? <>We sent the link to <strong className="text-white">{email}</strong>.</> : 'Use the email address from your registration.'}</p>
          {message && <Alert>{message}</Alert>}
          <Button type="button" variant="outline" className="w-full" onClick={resend} disabled={pending || !email || cooldown > 0}>{pending ? 'Sending…' : cooldown ? `Resend in ${cooldown}s` : 'Resend Verification Email'}</Button>
        </div>
      )}
    </AuthCard>
  );
}
