import { useParams, useNavigate } from 'react-router-dom';
import { useUser, useUserApplications } from '@/hooks';
import { useUserCheckRequests, useCheckUserLimit, useCheckLimitAuditLogs } from '@/hooks/use-check-discounting';
import type { LoanApplication } from '@/types/loan-application.types';
import type { ApplicationNote } from '@/types/user.types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { EditUserDialog } from './components/edit-user-dialog';
import { ChangePasswordDialog } from './components/change-password-dialog';
import { CheckLimitDialog } from './components/check-limit-dialog';
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  FileText,
  StickyNote,
  User as UserIcon,
  Hash,
  CheckCircle,
  XCircle,
  ShieldCheck,
  KeyRound,
  MailIcon,
  Receipt,
  History,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  SUBMITTED: 'bg-amber-50 text-amber-700 border-amber-200',
  IN_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-600 border-red-200',
  CANCELLED: 'bg-neutral-100 text-neutral-400 border-neutral-200',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  IN_REVIEW: 'In Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

const CHECK_STATUS_COLORS: Record<string, string> = {
  PENDING:                'bg-neutral-100 text-neutral-500 border-neutral-200',
  IN_PROCESS:             'bg-amber-50 text-amber-700 border-amber-200',
  WAITING_FOR_DOCUMENTS:  'bg-orange-50 text-orange-700 border-orange-200',
  FOLLOW_UP_LATER:        'bg-blue-50 text-blue-700 border-blue-200',
  LIMIT_EXCEEDED:         'bg-red-50 text-red-700 border-red-200',
  APPROVED:               'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED:               'bg-red-50 text-red-600 border-red-200',
  COMPLETED:              'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED:              'bg-neutral-100 text-neutral-400 border-neutral-200',
};

const CHECK_STATUS_LABELS: Record<string, string> = {
  PENDING:                'Pending',
  IN_PROCESS:             'In Process',
  WAITING_FOR_DOCUMENTS:  'Waiting Docs',
  FOLLOW_UP_LATER:        'Follow Up',
  LIMIT_EXCEEDED:         'Limit Exceeded',
  APPROVED:               'Approved',
  REJECTED:               'Rejected',
  COMPLETED:              'Completed',
  CANCELLED:              'Cancelled',
};

function InfoField({
  label,
  value,
  icon: Icon,
  mono,
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
        {label}
      </p>
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
        <p className={`text-[13px] font-medium text-foreground ${mono ? 'tabular-nums' : ''}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

function SecurityRow({
  icon: Icon,
  label,
  status,
  statusClass,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  status: string;
  statusClass: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="flex items-center gap-2.5">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-[13px] text-foreground">{label}</span>
      </div>
      <Badge variant="outline" className={`text-[10px] font-medium ${statusClass}`}>
        {status}
      </Badge>
    </div>
  );
}

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: user, isLoading, isError } = useUser(id!);
  const { data: applications = [], isLoading: appsLoading } = useUserApplications(id!);
  const { data: checkRequests = [], isLoading: checksLoading } = useUserCheckRequests(id!);
  const { data: checkLimit }                                    = useCheckUserLimit(id!);
  const { data: limitAuditLogs = [] }                           = useCheckLimitAuditLogs(id!);

  const comments: ApplicationNote[] = user?.comments ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-sm text-muted-foreground">Loading user details...</p>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <p className="text-sm text-red-500">Failed to load user details.</p>
        <Button onClick={() => navigate('/users')} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Users
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/users')}
          className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Users
        </button>
      </div>

      {/* Profile Hero */}
      <Card className="rounded-2xl border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-5">
            <Avatar className="w-14 h-14">
              <AvatarFallback className="bg-[#2B4B7C]/10 text-[#2B4B7C] text-lg font-semibold">
                {user.firstName?.[0] ?? ''}{user.lastName?.[0] ?? ''}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-semibold text-foreground font-serif">
                  {user.firstName} {user.lastName}
                </h2>
                <Badge
                  variant="outline"
                  className={`text-[10px] font-medium shrink-0 ${user.emailVerified ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}
                >
                  {user.emailVerified
                    ? <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Verified</span>
                    : <span className="flex items-center gap-1"><XCircle className="w-3 h-3" /> Unverified</span>}
                </Badge>
              </div>
              <p className="text-[12px] text-muted-foreground font-mono mt-0.5 truncate">{user.idNumber}</p>
            </div>
            <p className="text-[12px] text-muted-foreground hidden sm:block shrink-0">
              Member since{' '}
              {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Row 2 — Personal Info · Security · Check Limit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Personal Information */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-0 pt-5 px-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-[#2B4B7C] flex items-center gap-2">
                <UserIcon className="w-4 h-4" />
                Personal Information
              </CardTitle>
              <EditUserDialog user={user} />
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-4">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <InfoField label="First Name" value={user.firstName} icon={UserIcon} />
              <InfoField label="Last Name"  value={user.lastName}  icon={UserIcon} />
              <InfoField label="Email"      value={user.email}     icon={Mail} />
              <InfoField label="Phone"      value={user.phoneNumber ?? '—'} icon={Phone} mono />
              <InfoField label="ID Number"  value={user.idNumber ?? '—'}    icon={Hash}  mono />
              <InfoField
                label="Registered"
                value={new Date(user.createdAt).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                })}
                icon={Calendar}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-0 pt-5 px-6">
            <CardTitle className="text-sm font-medium text-[#2B4B7C] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <div className="divide-y divide-border">
              <SecurityRow
                icon={MailIcon}
                label="Email Verification"
                status={user.emailVerified ? 'Verified' : 'Not Verified'}
                statusClass={user.emailVerified
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'}
              />
              <SecurityRow
                icon={KeyRound}
                label="Password"
                status="Set"
                statusClass="bg-neutral-100 text-neutral-500 border-neutral-200"
              />
            </div>
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
              <ChangePasswordDialog userId={user.id} />
            </div>
          </CardContent>
        </Card>

        {/* Check Discounting Limit */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-0 pt-5 px-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-[#2B4B7C] flex items-center gap-2">
                <Receipt className="w-4 h-4" />
                Discounting Limit
              </CardTitle>
              <CheckLimitDialog userId={id!} />
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-4 space-y-4">
            {checkLimit ? (
              <>
                <div className="grid grid-cols-2 gap-y-4">
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Max Limit</p>
                    <p className="text-[15px] font-semibold text-foreground tabular-nums">
                      {checkLimit.currency === 'ILS' ? '₪' : checkLimit.currency}{' '}
                      {Number(checkLimit.maxLimit).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Available</p>
                    <p className="text-[15px] font-semibold text-emerald-600 tabular-nums">
                      {checkLimit.currency === 'ILS' ? '₪' : checkLimit.currency}{' '}
                      {Number(checkLimit.available).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Used</p>
                    <p className="text-[15px] font-semibold text-amber-600 tabular-nums">
                      {checkLimit.currency === 'ILS' ? '₪' : checkLimit.currency}{' '}
                      {Number(checkLimit.usedAmount).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Status</p>
                    {checkLimit.isBlocked ? (
                      <Badge className="bg-red-50 text-red-600 border-red-200 text-[11px]">Blocked</Badge>
                    ) : (
                      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]">Active</Badge>
                    )}
                  </div>
                </div>
                {/* Usage bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Usage</span>
                    <span>
                      {checkLimit.maxLimit > 0
                        ? Math.round((checkLimit.usedAmount / checkLimit.maxLimit) * 100)
                        : 0}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3B7BBF] transition-all"
                      style={{
                        width: `${checkLimit.maxLimit > 0
                          ? Math.min(100, (checkLimit.usedAmount / checkLimit.maxLimit) * 100)
                          : 0}%`,
                      }}
                    />
                  </div>
                </div>
                {checkLimit.isBlocked && checkLimit.blockedReason && (
                  <p className="text-[11px] text-red-500 italic">{checkLimit.blockedReason}</p>
                )}
                {/* Limit change history */}
                {limitAuditLogs.length > 0 && (
                  <div className="pt-3 border-t border-border space-y-2">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                      <History className="w-3 h-3" /> Change History
                    </p>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {limitAuditLogs.map((log) => {
                        const meta = log.metadata as Record<string, unknown> | null;
                        return (
                          <div key={log.id} className="flex items-start gap-2 text-[11px]">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#3B7BBF]/50 mt-1.5 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <span className="text-foreground font-medium">{log.actorName ?? 'System'}</span>
                              {' '}set limit to{' '}
                              <span className="font-semibold">
                                {meta?.currency === 'ILS' ? '₪' : String(meta?.currency ?? '')}
                                {Number(meta?.maxLimit ?? 0).toLocaleString()}
                              </span>
                              {meta?.isBlocked === true && (
                                <span className="ml-1 text-red-500">· blocked</span>
                              )}
                            </div>
                            <span className="text-muted-foreground shrink-0">
                              {new Date(log.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No limit configured.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 3 — Loan Applications + Check Discounting Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Loan Applications */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[#2B4B7C] flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Loan Applications
              <span className="text-xs text-muted-foreground font-normal">
                ({appsLoading ? '…' : applications.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appsLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : applications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No loan applications found
              </div>
            ) : (
              <div className="space-y-3">
                {applications.map((app: LoanApplication) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-4 bg-muted/50 rounded-xl cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => navigate(`/loan-applications/${app.id}`)}
                  >
                    <div>
                      <p className="text-[13px] font-medium text-foreground font-mono">
                        {app.id.slice(0, 8)}…
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {new Date(app.createdAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-[14px] tabular-nums font-semibold">
                        ₪ {parseFloat(app.requestedAmount).toLocaleString()}
                      </p>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-medium ${STATUS_COLORS[app.status] ?? 'bg-neutral-100 text-neutral-500'}`}
                      >
                        {STATUS_LABELS[app.status] ?? app.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Check Discounting Requests */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[#2B4B7C] flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Check Discounting Requests
              <span className="text-xs text-muted-foreground font-normal">
                ({checksLoading ? '…' : checkRequests.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {checksLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : checkRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No check discounting requests found
              </div>
            ) : (
              <div className="space-y-3">
                {checkRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between p-4 bg-muted/50 rounded-xl cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => navigate(`/check-discounting/${req.id}`)}
                  >
                    <div>
                      <p className="text-[13px] font-medium text-foreground font-mono">
                        {req.requestNumber}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Check #{req.checkNumber} · {req.bankName}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-[14px] tabular-nums font-semibold">
                        {req.currency === 'ILS' ? '₪' : req.currency}{' '}
                        {parseFloat(req.checkAmount).toLocaleString()}
                      </p>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-medium ${CHECK_STATUS_COLORS[req.status] ?? 'bg-neutral-100 text-neutral-500'}`}
                      >
                        {CHECK_STATUS_LABELS[req.status] ?? req.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4 — Comments */}
      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-[#2B4B7C] flex items-center gap-2">
            <StickyNote className="w-4 h-4" />
            Comments
            <span className="text-xs text-muted-foreground font-normal">
              ({comments.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No comments yet
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {comments.map((note) => (
                <div key={note.id} className="p-3 rounded-xl border border-border bg-white">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-foreground">
                        {note.author.name}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-mono text-muted-foreground border-border px-1.5"
                      >
                        {note.applicationId.slice(0, 8)}…
                      </Badge>
                    </div>
                    <p className="text-[13px] text-foreground">{note.content}</p>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(note.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

