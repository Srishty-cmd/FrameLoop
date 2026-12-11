import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';

export function UnauthorizedPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <ShieldAlert size={44} className="text-destructive" aria-hidden />
      <h1 className="text-3xl font-semibold">Access denied</h1>
      <p className="max-w-md text-muted-foreground">
        Your account does not have administrator permission. If you believe this is a mistake,
        contact the project owner.
      </p>
      <Button
        onClick={async () => {
          await logout();
          navigate('/login', { replace: true });
        }}
      >
        Sign in with a different account
      </Button>
    </div>
  );
}
