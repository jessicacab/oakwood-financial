import { useLoanApplications } from '@/hooks';
import { ApplicationsTable } from './components/applications-table';

export function LoanApplicationsPage() {
  const { data: applications = [], isLoading, isError } = useLoanApplications();

  if (isLoading) return <p className="text-sm text-neutral-400">Loading applications...</p>;
  if (isError) return <p className="text-sm text-red-500">Failed to load applications.</p>;

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-3">
          <ApplicationsTable data={applications}  />
        </div>

      </div>
    </div>
  );
}
