import { LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

const nav = [{ to: '/', label: 'Overview', icon: LayoutDashboard, end: true }];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="bg-primary text-primary-foreground">
        <div className="flex items-center justify-between p-4 md:block md:space-y-8 md:p-6">
          <div>
            <p className="font-display text-xl font-semibold">FrameLoop</p>
            <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-primary-foreground/10 px-2 py-0.5 text-[11px] uppercase tracking-widest">
              <ShieldCheck size={12} aria-hidden /> Admin
            </p>
          </div>
          <nav aria-label="Admin" className="flex gap-1 md:flex-col">
            {nav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center gap-2 rounded-md px-3 text-sm',
                    isActive
                      ? 'bg-primary-foreground/15 font-medium'
                      : 'text-primary-foreground/80 hover:bg-primary-foreground/10',
                  )
                }
              >
                <Icon size={18} aria-hidden /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-8">
          <p className="truncate text-sm text-muted-foreground">
            Signed in as <span className="text-foreground">{user?.email}</span>
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await logout();
              navigate('/login', { replace: true });
            }}
          >
            <LogOut size={16} aria-hidden /> Log out
          </Button>
        </header>
        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
