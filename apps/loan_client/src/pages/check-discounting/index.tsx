import { Link, useNavigate } from 'react-router-dom';
import {
  useMyCheckRequests,
  useMyCheckLimit,
  useCancelCheckRequest,
} from '@/hooks/use-check-discounting';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Plus,
  ChevronRight,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Ban,
} from 'lucide-react';
import type { CheckStatus } from '@/api/check-discounting.api';

function fmt(val: string | number) {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StatusBadge({ status }: { status: CheckStatus }) {
  switch (status) {
    case 'PENDING':
      return (
        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-[11px] font-medium">
          <Clock className="w-3 h-3 mr-1" /> Pending
        </Badge>
      );
    case 'IN_PROCESS':
      return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 text-[11px] font-medium">
          <Clock className="w-3 h-3 mr-1" /> In Process
        </Badge>
      );
    case 'WAITING_FOR_DOCUMENTS':
      return (
        <Badge className="bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-50 text-[11px] font-medium">
          <FileText className="w-3 h-3 mr-1" /> Docs Required
        </Badge>
      );
    case 'FOLLOW_UP_LATER':
      return (
        <Badge className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 text-[11px] font-medium">
          Follow Up
        </Badge>
      );
    case 'LIMIT_EXCEEDED':
      return (
        <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-50 text-[11px] font-medium">
          <AlertTriangle className="w-3 h-3 mr-1" /> Limit Exceeded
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
    case 'COMPLETED':
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-[11px] font-medium">
          <CheckCircle2 className="w-3 h-3 mr-1" /> Completed
        </Badge>
      );
    case 'CANCELLED':
      return (
        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-[11px] font-medium">
          <Ban className="w-3 h-3 mr-1" /> Cancelled
        </Badge>
      );
  }
}

export function CheckDiscountingPage() {
  const navigate = useNavigate();
  const { data: requests = [], isLoading, isError } = useMyCheckRequests();
  const { data: limit }                              = useMyCheckLimit();
  const { mutate: cancel, isPending: isCancelling }  = useCancelCheckRequest();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        {[1, 2].map((i) => (
          <Card key={i} className="rounded-2xl shadow-sm">
            <CardContent className="p-6 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-3" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return <p className="text-sm text-red-500">Failed to load requests.</p>;
  }

  const currency = limit?.currency ?? 'ILS';
  const currencySymbol = currency === 'ILS' ? '₪' : currency;

  return (
    <div className="flex flex-col gap-5">
      {/* Limit banner */}
      {limit && (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5">
            {limit.isBlocked ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-50">
                  <Ban className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-red-700">Account Blocked</p>
                  <p className="text-xs text-muted-foreground">{limit.blockedReason ?? 'Contact support for details.'}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Available Limit</p>
                    <p className="text-lg font-semibold tabular-nums">
                      {currencySymbol} {fmt(limit.available)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-6 text-center sm:text-right">
                  <div>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Max Limit</p>
                    <p className="text-sm font-medium tabular-nums">{currencySymbol} {fmt(limit.maxLimit)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">In Use</p>
                    <p className="text-sm font-medium tabular-nums">{currencySymbol} {fmt(limit.usedAmount)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Total Discounted</p>
                    <p className="text-sm font-medium tabular-nums">{currencySymbol} {fmt(limit.totalDiscounted)}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-muted-foreground">
          {requests.length} request{requests.length !== 1 ? 's' : ''}
        </p>
        <Link
          to="/check-discounting/new"
          className="flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Request
        </Link>
      </div>

      {/* Empty state */}
      {requests.length === 0 && (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-muted">
              <FileText className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground font-serif">No Requests Yet</h3>
            <p className="text-[13px] text-muted-foreground text-center max-w-md">
              Submit a check for discounting and track it here.
            </p>
            <Link
              to="/check-discounting/new"
              className="mt-2 flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" /> Submit Check
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Request cards */}
      {requests.map((req) => (
        <Card
          key={req.id}
          onClick={() => navigate(`/check-discounting/${req.id}`)}
          className="rounded-2xl shadow-sm cursor-pointer hover:shadow-md transition-shadow"
        >
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex-1 min-w-0">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground flex-wrap">
                  Check #{req.checkNumber}
                  <StatusBadge status={req.status} />
                </CardTitle>
                <CardDescription className="mt-1 text-xs">
                  {req.requestNumber} · {req.issuerName} · {req.bankName}
                </CardDescription>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Amount</p>
                  <p className="text-lg font-semibold tabular-nums">
                    {currencySymbol} {fmt(req.checkAmount)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground mt-0.5" />
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            <Separator />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Check due date: {req.checkDate}</span>
              <span>Submitted: {new Date(req.createdAt).toLocaleDateString()}</span>
            </div>

            {req.status === 'PENDING' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); cancel(req.id); }}
                  disabled={isCancelling}
                  className="h-8 px-4 rounded-lg bg-red-50 text-red-600 text-[12px] font-medium hover:bg-red-100 transition-colors disabled:opacity-50 border border-red-100"
                >
                  {isCancelling ? 'Cancelling…' : 'Cancel Request'}
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
