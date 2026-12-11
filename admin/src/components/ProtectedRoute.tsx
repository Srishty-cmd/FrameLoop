import { Navigate, Outlet, useLocation } from 'react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';

/** UX-level guard. The API independently enforces ADMIN on every /admin request. */
export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="space-y-4 p-8" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (status === 'guest')
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (status === 'forbidden') return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
}
