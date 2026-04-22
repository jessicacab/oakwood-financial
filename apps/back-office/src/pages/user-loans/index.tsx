import { useUserLoans } from '@/hooks/use-user-loans';
import { UserLoansTable } from './components/user-loans-table';

export function UserLoansPage() {
  const { data: loans = [], isLoading, isError } = useUserLoans();

  if (isLoading) return <p className="text-sm text-neutral-400">Loading loans...</p>;
  if (isError) return <p className="text-sm text-red-500">Failed to load loans.</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-3">
          <UserLoansTable data={loans} />
        </div>
      </div>
    </div>
  );
}
