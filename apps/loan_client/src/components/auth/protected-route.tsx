import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';

export function ProtectedRoute() {
  const { isAuthenticated, isPending } = useAuth();

  if (isPending && !isAuthenticated) return <div className="flex h-screen items-center justify-center text-sm text-neutral-400">Checking session...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
}
