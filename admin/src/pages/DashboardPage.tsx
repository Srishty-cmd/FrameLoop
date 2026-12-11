import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert } from '@/components/ui/alert';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

interface Overview {
  counts: { customers: number; admins: number };
}

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Overview>('/admin/overview')
      .then(setData)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Failed to load overview'));
  }, []);

  const stats = [
    { label: 'Customers', value: data?.counts.customers },
    { label: 'Administrators', value: data?.counts.admins },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Overview</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome, {user?.fullName}. Moderation, users and reports will appear here in later phases.
        </p>
      </div>
      {error && <Alert variant="error">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="font-display text-4xl">
                {s.value === undefined ? <Skeleton className="h-10 w-16" /> : s.value}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Planned modules</CardTitle>
          <CardDescription>
            Listing moderation · User management · Passport verification · Donations · Orders ·
            Reports · Audit log
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Not implemented in Phase 1.
        </CardContent>
      </Card>
    </div>
  );
}
