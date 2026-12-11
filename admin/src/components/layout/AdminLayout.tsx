import { NavLink, Outlet, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

const nav = [{ to: '/', label: 'Overview', end: true }];

/** PLACEHOLDER admin layout. Final sidebar/top-bar design is pending approval. */
export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[200px_1fr]">
      <aside className="border-b border-border md:border-b-0 md:border-r">
        <div className="space-y-4 p-4">
          <p className="font-semibold">FrameLoop Admin</p>
          <nav aria-label="Admin" className="flex gap-1 md:flex-col">
            {nav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm',
                    isActive ? 'bg-muted font-medium' : 'text-muted-foreground',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await logout();
              navigate('/login', { replace: true });
            }}
          >
            Log out
          </Button>
        </header>
        <main className="flex-1 p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
