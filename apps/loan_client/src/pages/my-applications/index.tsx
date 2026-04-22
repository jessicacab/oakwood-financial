import { Link, useNavigate } from 'react-router-dom';
import { useMyLoanApplications, useCancelLoanApplication } from '@/hooks/use-loan-applications';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Plus,
  Search,
  ShieldCheck,
  Banknote,
  CheckCircle2,
  Clock,
  FileText,
  FileCheck,
  XCircle,
  ChevronRight,
} from 'lucide-react';
import type { ApplicationStatus } from '@/api/loan-applications.api';

// ─── Review stages (matching sample-ui) ────────────────────────────────────

const reviewStages = [
  { label: 'Submitted', icon: Search },
  { label: 'Underwriting', icon: ShieldCheck },
  { label: 'Approval',      icon: Banknote },
];

// Maps real API status to which review stage is "current"
// SUBMITTED → 0, IN_REVIEW → 1, APPROVED → all done (3)
function getReviewStage(status: ApplicationStatus): number {
  switch (status) {
    case 'SUBMITTED':  return 0;
    case 'IN_REVIEW':  return 1;
    case 'APPROVED':   return 3; // all completed
    default:           return -1; // REJECTED / CANCELLED — no progress shown
  }
}

function getDefaultNote(status: ApplicationStatus): string {
  switch (status) {
    case 'SUBMITTED':  return 'Your application has been received and is queued for credit review.';
    case 'IN_REVIEW':  return 'Your application is currently under review by our underwriting team.';
    case 'APPROVED':   return 'Congratulations! Your application has been approved. Disbursement will be processed shortly.';
    case 'REJECTED':   return 'Unfortunately, your application did not meet our current criteria. Please contact support for details.';
    case 'CANCELLED':  return 'This application was cancelled.';
  }
}

// ─── Status badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case 'SUBMITTED':
      return (
        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-[11px] font-medium">
          <Clock className="w-3 h-3 mr-1" /> Submitted
        </Badge>
      );
    case 'IN_REVIEW':
      return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 text-[11px] font-medium">
          <Search className="w-3 h-3 mr-1" /> Under Review
        </Badge>
      );
    case 'APPROVED':
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-[11px] font-medium">
          <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
        </Badge>
      );
    case 'REJECTED':
      return (
        <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-50 text-[11px] font-medium">
          <XCircle className="w-3 h-3 mr-1" /> Rejected
        </Badge>
      );
    case 'CANCELLED':
      return (
        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-[11px] font-medium">
          Cancelled
        </Badge>
      );
  }
}

// ─── Page ──────────────────────────────────────────────────────────────────

export function MyApplicationsPage() {
  const navigate = useNavigate();
  const { data: applications = [], isLoading, isError } = useMyLoanApplications();
  const { mutate: cancel, isPending: isCancelling } = useCancelLoanApplication();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        {[1, 2].map((i) => (
          <Card key={i} className="rounded-2xl shadow-sm">
            <CardContent className="p-6 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-3" />
              <div className="h-3 bg-muted rounded w-1/2 mb-6" />
              <div className="h-10 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return <p className="text-sm text-red-500">Failed to load applications.</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-muted-foreground">
          {applications.length} application{applications.length !== 1 ? 's' : ''}
        </p>
        <Link
          to="/apply"
          className="flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Application
        </Link>
      </div>

      {/* Empty state */}
      {applications.length === 0 && (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-muted">
              <FileText className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground font-serif">No Active Applications</h3>
            <p className="text-[13px] text-muted-foreground text-center max-w-md">
              You don't have any pending loan applications. Start a new application
              to see your status here.
            </p>
            <Link
              to="/apply"
              className="mt-2 flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" /> Apply Now
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Application cards */}
      {applications.map((app) => {
        const reviewStage = getReviewStage(app.status);
        const showProgress = reviewStage >= 0;

        return (
          <Card key={app.id} onClick={() => navigate(`/my-applications/${app.id}`)} className="rounded-2xl shadow-sm cursor-pointer">
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground flex-wrap">
                    {app.productName ?? 'Loan Application'}
                    <StatusBadge status={app.status} />
                  </CardTitle>
                  <CardDescription className="mt-1.5 text-xs">
                    Application {app.applicationNumber ?? app.id}
                    {' · '}Submitted{' '}
                    {new Date(app.submittedAt ?? app.createdAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </CardDescription>
                </div>
                <div className="flex items-start gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Requested Amount</p>
                    <p className="text-lg font-semibold text-foreground tabular-nums">
                      ₪ {parseFloat(app.requestedAmount).toLocaleString()}
                    </p>
                  </div>
                  <span className="mt-1 p-1 rounded-md text-muted-foreground">
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              {/* Review Progress */}
              {showProgress && (
                <div className="relative">
                  <div className="flex items-center justify-between">
                    {reviewStages.map((stage, index) => {
                      const isCompleted = index < reviewStage;
                      const isCurrent   = index === reviewStage;
                      const StageIcon   = stage.icon;
                      return (
                        <div key={stage.label} className="flex flex-col items-center gap-2 relative z-10">
                          <div
                            className={[
                              'flex items-center justify-center w-9 h-9 rounded-full border-2 transition-colors',
                              isCompleted
                                ? 'bg-primary border-primary'
                                : isCurrent
                                  ? 'bg-card border-accent'
                                  : 'bg-card border-border',
                            ].join(' ')}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                            ) : (
                              <StageIcon
                                className={isCurrent ? 'w-4 h-4 text-accent' : 'w-4 h-4 text-muted-foreground/50'}
                                strokeWidth={1.5}
                              />
                            )}
                          </div>
                          <span
                            className={[
                              'text-[11px] font-medium text-center max-w-20 leading-tight',
                              isCompleted || isCurrent ? 'text-foreground' : 'text-muted-foreground',
                            ].join(' ')}
                          >
                            {stage.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Connecting line */}
                  <div className="absolute top-4.5 left-4.5 right-4.5 h-px bg-border z-0">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{
                        width: `${Math.min((reviewStage / (reviewStages.length - 1)) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <Separator />

              {/* Latest Update */}
              <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 border border-border">
                <FileCheck className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="text-[11px] font-medium text-foreground uppercase tracking-wide">Latest Update</p>
                  <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                    {getDefaultNote(app.status)}
                  </p>
                </div>
              </div>

              {/* Cancel button */}
              {app.status === 'SUBMITTED' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); cancel(app.id); }}
                    disabled={isCancelling}
                    className="h-8 px-4 rounded-lg bg-red-50 text-red-600 text-[12px] font-medium hover:bg-red-100 transition-colors disabled:opacity-50 border border-red-100"
                  >
                    {isCancelling ? 'Cancelling…' : 'Cancel Application'}
                  </button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
