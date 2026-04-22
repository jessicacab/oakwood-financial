import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useUserLoan, useLoanInstallments, useUpdateUserLoanStatus } from '@/hooks/use-user-loans';
import { useApplicationDocuments } from '@/hooks/use-loan-applications';
import type { LoanStatus, LoanInstallment } from '@/types/user-loan.types';
import type { ApplicationDocument } from '@/api/loan-applications.api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Landmark,
  Calendar,
  TrendingDown,
  Clock,
  DollarSign,
  Percent,
  User,
  Paperclip,
  ExternalLink,
} from 'lucide-react';

const LOAN_STATUS_COLORS: Record<string, string> = {
  PENDING_DISBURSE: 'bg-amber-50 text-amber-700 border-amber-200',
  DISBURSED: 'bg-blue-50 text-blue-700 border-blue-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DELINQUENT: 'bg-orange-50 text-orange-700 border-orange-200',
  CLOSED: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  DEFAULTED: 'bg-red-50 text-red-600 border-red-200',
};

const LOAN_STATUS_LABELS: Record<string, string> = {
  PENDING_DISBURSE: 'Pending Disburse',
  DISBURSED: 'Disbursed',
  ACTIVE: 'Active',
  DELINQUENT: 'Delinquent',
  CLOSED: 'Closed',
  DEFAULTED: 'Defaulted',
};

const INSTALLMENT_STATUS_COLORS: Record<string, string> = {
  UPCOMING: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  DUE: 'bg-amber-50 text-amber-700 border-amber-200',
  PARTIAL: 'bg-blue-50 text-blue-700 border-blue-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  LATE: 'bg-red-50 text-red-600 border-red-200',
  WAIVED: 'bg-purple-50 text-purple-600 border-purple-200',
};

export function UserLoanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: loan, isLoading, isError } = useUserLoan(id!);
  const { data: installments = [], isLoading: installmentsLoading } = useLoanInstallments(id!);
  const { data: documents = [], isLoading: docsLoading } = useApplicationDocuments(loan?.applicationId ?? '');
  const { mutate: updateStatus, isPending: isStatusPending } = useUpdateUserLoanStatus();

  const [selectedStatus, setSelectedStatus] = useState<LoanStatus | ''>('');

  const handleStatusChange = () => {
    if (selectedStatus && loan) {
      updateStatus(
        { id: loan.id, status: selectedStatus as LoanStatus },
        { onSuccess: () => setSelectedStatus('') },
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-sm text-muted-foreground">Loading loan details...</p>
      </div>
    );
  }

  if (isError || !loan) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <p className="text-sm text-red-500">Failed to load loan details.</p>
        <Button onClick={() => navigate('/user-loans')} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Loans
        </Button>
      </div>
    );
  }

  const paidCount = installments.filter((i) => i.status === 'PAID').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button onClick={() => navigate('/user-loans')} variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">Loan Details</h1>
            <p className="text-sm text-neutral-500 mt-0.5">{loan.loanNumber}</p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-xs font-medium ${LOAN_STATUS_COLORS[loan.status] ?? 'bg-neutral-100 text-neutral-500'}`}
        >
          {LOAN_STATUS_LABELS[loan.status] ?? loan.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Loan Summary */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <Landmark className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">Loan Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <DollarSign className="w-3 h-3" />
                    Principal Amount
                  </Label>
                  <p className="text-lg font-semibold text-primary mt-1">
                    {loan.currency} {parseFloat(loan.principalAmount).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    Term
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">{loan.termMonths} months</p>
                </div>
                {loan.startDate && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Start Date</Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      {new Date(loan.startDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {loan.nextDueDate && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Next Due Date</Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      {new Date(loan.nextDueDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Outstanding Balances */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <TrendingDown className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                  Outstanding Balances
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl bg-neutral-50 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Principal
                  </p>
                  <p className="text-base font-semibold text-primary mt-1">
                    {loan.currency} {parseFloat(loan.outstandingPrincipal).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-50 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Interest
                  </p>
                  <p className="text-base font-semibold text-primary mt-1">
                    {loan.currency} {parseFloat(loan.outstandingInterest).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-50 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Fees
                  </p>
                  <p className="text-base font-semibold text-primary mt-1">
                    {loan.currency} {parseFloat(loan.outstandingFees).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Installment Schedule */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                    <Calendar className="w-4 h-4 text-[#3B7BBF]" />
                  </div>
                  <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                    Installment Schedule
                  </CardTitle>
                </div>
                {installments.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {paidCount} / {installments.length} paid
                  </p>
                )}
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {installmentsLoading ? (
                <p className="text-sm text-muted-foreground px-6 pb-4">Loading installments...</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border">
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9 pl-6">
                        #
                      </TableHead>
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9">
                        Due Date
                      </TableHead>
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9">
                        Principal
                      </TableHead>
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9">
                        Interest
                      </TableHead>
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9">
                        Total Due
                      </TableHead>
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9">
                        Total Paid
                      </TableHead>
                      <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-9 text-center pr-6">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {installments.map((installment: LoanInstallment) => (
                      <TableRow
                        key={installment.id}
                        className="border-border hover:bg-muted/30 transition-colors"
                      >
                        <TableCell className="pl-6 py-2.5">
                          <span className="text-[12px] font-medium text-primary tabular-nums">
                            {installment.installmentNumber}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[12px] text-muted-foreground">
                            {new Date(installment.dueDate).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[12px] tabular-nums text-primary">
                            {parseFloat(installment.principalDue).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[12px] tabular-nums text-primary">
                            {parseFloat(installment.interestDue).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[12px] font-medium tabular-nums text-primary">
                            {parseFloat(installment.totalDue).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[12px] tabular-nums text-muted-foreground">
                            {parseFloat(installment.totalPaid).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </TableCell>
                        <TableCell className="text-center pr-6">
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium ${INSTALLMENT_STATUS_COLORS[installment.status] ?? 'bg-neutral-100 text-neutral-500'}`}
                          >
                            {installment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {installments.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-8 text-muted-foreground text-sm"
                        >
                          No installments found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
          {/* Documents */}
          {loan.applicationId && (
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                    <Paperclip className="w-4 h-4 text-[#3B7BBF]" />
                  </div>
                  <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                    Documents {documents.length > 0 && `(${documents.length})`}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {docsLoading ? (
                  <p className="text-sm text-muted-foreground">Loading documents...</p>
                ) : documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No documents on file.</p>
                ) : (
                  <div className="space-y-2">
                    {documents.map((doc: ApplicationDocument) => (
                      <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3 bg-neutral-50/50">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-primary truncate">{doc.fileName}</p>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">{doc.type}</p>
                          </div>
                        </div>
                        {doc.signedUrl && (
                          <a
                            href={doc.signedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs font-medium text-[#3B7BBF] hover:underline shrink-0 ml-3"
                          >
                            <ExternalLink className="w-3 h-3" />
                            View
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Update Status */}
          {/* <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <Clock className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">Update Status</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Change Status</Label>
                <Select
                  value={selectedStatus}
                  onValueChange={(v) => setSelectedStatus(v as LoanStatus)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select new status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING_DISBURSE">Pending Disburse</SelectItem>
                    <SelectItem value="DISBURSED">Disbursed</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="DELINQUENT">Delinquent</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                    <SelectItem value="DEFAULTED">Defaulted</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleStatusChange}
                  disabled={!selectedStatus || isStatusPending || selectedStatus === loan.status}
                  className="w-full bg-[#3B7BBF] hover:bg-[#2B4B7C]"
                  size="sm"
                >
                  {isStatusPending ? 'Updating...' : 'Update Status'}
                </Button>
              </div>
            </CardContent>
          </Card> */}

          {/* User Information */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <User className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">User Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Full Name</Label>
                <p className="text-sm font-medium text-primary mt-1">
                  {loan.userFirstName && loan.userLastName
                    ? `${loan.userFirstName} ${loan.userLastName}`
                    : loan.userName ?? '—'}
                </p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Email</Label>
                <p className="text-sm font-medium text-primary mt-1">{loan.userEmail ?? '—'}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Phone</Label>
                <p className="text-sm font-medium text-primary mt-1">{loan.userPhone ?? '—'}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">ID Number</Label>
                <p className="text-[11px] font-mono text-primary mt-1">{loan.userIdNumber ?? '—'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#2B4B7C]">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                    <div className="w-px flex-1 bg-neutral-200 mt-1" />
                  </div>
                  <div className="flex-1 pb-3">
                    <p className="text-xs font-medium text-primary">Created</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(loan.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {loan.disbursedAt && (
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                      {loan.closedAt && <div className="w-px flex-1 bg-neutral-200 mt-1" />}
                    </div>
                    <div className="flex-1 pb-3">
                      <p className="text-xs font-medium text-primary">Disbursed</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(loan.disbursedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
                {loan.closedAt && (
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-primary">Closed</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(loan.closedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* IDs */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#2B4B7C]">References</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Loan ID</Label>
                <p className="text-[11px] font-mono text-primary mt-1 break-all">{loan.loanNumber}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Application ID</Label>
                <p className="text-[11px] font-mono text-primary mt-1 break-all">
                  {loan.applicationNumber}
                </p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">User ID</Label>
                <p className="text-[11px] font-mono text-primary mt-1 break-all">{loan.userIdNumber}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
