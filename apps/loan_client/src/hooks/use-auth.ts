import { useSession, signOut } from '@/lib/auth-client';

export function useAuth() {
  const { data: session, isPending, error, refetch } = useSession();

  const logout = async () => {
    await signOut();
    refetch();
    window.location.href = '/login';
  };

  return {
    session,
    user: session?.user ?? null,
    isAuthenticated: !!session,
    isPending,
    error,
    logout,
    refetch,
  };
}
