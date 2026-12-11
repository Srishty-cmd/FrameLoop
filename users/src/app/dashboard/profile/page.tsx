'use client';
import { useState } from 'react';
import { Field } from '@/components/auth/field';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, ApiError } from '@/lib/api';
import { useAuth, type User } from '@/lib/auth-context';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string; error?: ApiError } | null>(
    null,
  );
  if (!user) return null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setResult(null);
    const d = new FormData(e.currentTarget);
    try {
      const res = await api<{ user: User }>('/users/me', {
        method: 'PATCH',
        body: {
          fullName: String(d.get('fullName')),
          phone: String(d.get('phone')),
          city: String(d.get('city')),
          state: String(d.get('state')),
        },
      });
      setUser(res.user);
      setResult({ ok: true, message: 'Profile saved.' });
    } catch (err) {
      setResult({
        ok: false,
        message: err instanceof ApiError ? err.message : 'Could not save profile',
        error: err instanceof ApiError ? err : undefined,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Your profile</h1>
      <Card>
        <CardHeader>
          <CardTitle>Personal details</CardTitle>
          <CardDescription>
            Your email ({user.email}) and account role are managed by the system and cannot be
            edited here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="max-w-md space-y-4">
            {result && <Alert variant={result.ok ? 'success' : 'error'}>{result.message}</Alert>}
            <Field
              id="fullName"
              label="Full name"
              defaultValue={user.fullName}
              required
              maxLength={100}
              error={result?.error?.fieldError('fullName')}
            />
            <Field
              id="phone"
              label="Mobile number"
              inputMode="numeric"
              defaultValue={user.phone ?? ''}
              placeholder="10-digit Indian mobile"
              error={result?.error?.fieldError('phone')}
            />
            <Field id="city" label="City" defaultValue={user.city ?? ''} maxLength={80} />
            <Field id="state" label="State" defaultValue={user.state ?? ''} maxLength={80} />
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
