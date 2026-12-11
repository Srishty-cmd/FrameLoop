'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';

const upcoming = [
  'Listings and orders',
  'Prescriptions and matches',
  'Exchanges and donations',
  'Wishlist and messages',
];

export default function DashboardHome() {
  const { user } = useAuth();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Hello, {user?.fullName.split(' ')[0]}</h1>
        <p className="mt-1 text-muted-foreground">
          Your unified FrameLoop dashboard. Buying, selling, exchanging and donating will all live
          here.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming in later phases</CardTitle>
          <CardDescription>
            Phase 1 delivers the foundation: secure accounts and this dashboard shell.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2">
            {upcoming.map((u) => (
              <li key={u} className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                {u}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
