import { useUsers } from '@/hooks';
import { UsersTable } from './components/users-table';

export function UsersPage() {
  const { data: users = [], isLoading, isError } = useUsers();

  if (isLoading) return <p className="text-sm text-neutral-400">Loading users...</p>;
  if (isError) return <p className="text-sm text-red-500">Failed to load users.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">Users</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Manage registered users</p>
      </div>
      <UsersTable data={users} />
    </div>
  );
}
