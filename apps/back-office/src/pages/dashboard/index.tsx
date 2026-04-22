import { AdminKpiCards } from '@/components/admin/admin-kpi-cards';
import { AdminApplicationsTable } from '@/components/admin/admin-applications-table';
import { AdminUsersTable } from '@/components/admin/admin-users-table';
import { RecentCheckRequests } from './components/recent-check-requests';
import { useDashboard } from '@/hooks/use-dashboard';
import type { AdminUser, AdminLoanApplication, ApplicationCRMStatus } from '@/lib/admin-mock-data';
import { DashboardApplication, DashboardUser } from '@/types/dashboard.types';

const DB_STATUS_TO_CRM: Record<string, ApplicationCRMStatus> = {
  DRAFT: 'new',
  SUBMITTED: 'new',
  IN_REVIEW: 'pending_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'rejected',
};

function toAdminApplication(app: DashboardApplication): AdminLoanApplication {
  return {
    id: app.id,
    applicationNumber: app.applicationNumber,
    userId: app.userId,
    userIdNumber: app.userIdNumber ?? '',
    userName: app.userName ?? '',
    userEmail: app.userEmail ?? '',
    userPhone: '',
    type: app.productName,
    requestedAmount: Number(app.requestedAmount),
    submittedDate: app.submittedAt ?? app.createdAt,
    status: DB_STATUS_TO_CRM[app.status] ?? 'new',
    assignedTo: null,
    lastUpdated: app.createdAt,
    interestRate: null,
    documents: [],
    internalNotes: '',
    comments: [],
  };
}

function toAdminUser(u: DashboardUser): AdminUser {
  return {
    id: u.id,
    firstName: u.firstName ?? '',
    lastName: u.lastName ?? '',
    email: u.email,
    phone: u.phoneNumber ?? '',
    idNumber: u.idNumber ?? '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    dateOfBirth: '',
    employmentStatus: '',
    annualIncome: 0,
    registeredDate: u.createdAt,
    lastLogin: '',
    status: u.status,
    totalLoans: 0,
    activeLoans: 0,
    totalBorrowed: 0,
    outstandingBalance: 0,
  };
}

export function DashboardPage() {
  const { data, isLoading } = useDashboard();

  const stats = data?.stats ?? {
    totalUsers: 0,
    activeApplications: 0,
    pendingReview: 0,
    approvedThisMonth: 0,
    rejectedThisMonth: 0,
    totalLoanVolume: 0,
    totalCheckRequests: 0,
  };

  const applications = (data?.recentApplications ?? []).map(toAdminApplication);
  const users = (data?.recentUsers ?? []).map(toAdminUser);
  const checkRequests = data?.recentCheckRequests ?? [];

  return (
    <div className="flex flex-col gap-5">
      <AdminKpiCards stats={stats} />
      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <AdminApplicationsTable
              applications={applications}
              compact
              title="Recent Applications"
            />
            <RecentCheckRequests
              requests={checkRequests}
              title="Recent Check Requests"
            />
          </div>
          <AdminUsersTable
            users={users}
            compact
            title="Recent Users"
          />
        </>
      )}
    </div>
  );
}
