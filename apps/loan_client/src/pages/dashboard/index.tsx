import { Link, useNavigate } from 'react-router-dom';
import { useMyLoanApplications } from '@/hooks/use-loan-applications';
import { useMyLoans, useAllInstallments } from '@/hooks/use-my-loans';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CircleDollarSign,
  Wallet,
  TrendingDown,
  CalendarClock,
  ClipboardList,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { ApplicationStatus } from '@/api/loan-applications.api';
import type { LoanStatus } from '@/api/my-loans.api';

// ─── Status styles ────────────────────────────────────────────────────────────

const APP_STATUS_BADGE: Record<ApplicationStatus, string> = {
  SUBMITTED:  'bg-blue-50 text-blue-700 border-blue-200',
  IN_REVIEW:  'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED:   'bg-red-50 text-red-700 border-red-200',
  CANCELLED:  'bg-muted text-muted-foreground border-border',
};

const LOAN_STATUS_BADGE: Record<LoanStatus, string> = {
  PENDING_DISBURSE: 'bg-amber-50 text-amber-700 border-amber-200',
  DISBURSED:        'bg-blue-50 text-blue-700 border-blue-200',
  ACTIVE:           'bg-emerald-50 text-emerald-700 border-emerald-200',
  DELINQUENT:       'bg-red-50 text-red-700 border-red-200',
  CLOSED:           'bg-muted text-muted-foreground border-border',
  DEFAULTED:        'bg-red-100 text-red-700 border-red-300',
};

const LOAN_STATUS_LABEL: Record<LoanStatus, string> = {
  PENDING_DISBURSE: 'Pending',
  DISBURSED:        'Disbursed',
  ACTIVE:           'Active',
  DELINQUENT:       'Delinquent',
  CLOSED:           'Closed',
  DEFAULTED:        'Defaulted',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(value: string | number, decimals = 2) {
  return parseFloat(String(value)).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ─── KPI card ─────────────────────────────────────────────────────────────────

interface KpiProps {
  label: string;
  value: string;
  subtext: string;
  iconBg: string;
  iconColor: string;
  icon: React.ElementType;
}

function KpiCard({ label, value, subtext, icon: Icon, iconBg, iconColor }: KpiProps) {
  return (
    <Card className="py-0 overflow-hidden rounded-2xl border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className={cn('flex items-center justify-center w-10 h-10 rounded-xl', iconBg)}>
            <Icon className={cn('w-5 h-5', iconColor)} strokeWidth={2} />
          </div>
        </div>
        <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-1">{label}</p>
        <p className="text-[26px] font-semibold tracking-tight text-foreground leading-none tabular-nums">{value}</p>
        <p className="text-[12px] text-muted-foreground mt-2">{subtext}</p>
      </CardContent>
    </Card>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2 min-w-22.5">
      <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <span className="text-[11px] text-muted-foreground tabular-nums w-8 text-right">
        {value.toFixed(0)}%
      </span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function DashboardPage() {
  const navigate = useNavigate();
  const { data: applications = [], isLoading: appsLoading } = useMyLoanApplications();
  const { data: loans = [], isLoading: loansLoading } = useMyLoans();
  const { data: allInstallments, isLoading: installmentsLoading } = useAllInstallments(loans);

  const activeLoans    = loans.filter((l) => l.status === 'ACTIVE' || l.status === 'DISBURSED');
  const totalPrincipal = loans.reduce((s, l) => s + parseFloat(l.principalAmount), 0);
  const totalOutstanding = loans.reduce(
    (s, l) => s + parseFloat(l.outstandingPrincipal) + parseFloat(l.outstandingInterest),
    0
  );
  const pctRepaid = totalPrincipal > 0
    ? (((totalPrincipal - totalOutstanding) / totalPrincipal) * 100).toFixed(1)
    : '0.0';

  // Next payment: sum monthly payments of active loans; find earliest due date
  const nextPaymentTotal = activeLoans.reduce((s, l) => {
    const p = parseFloat(l.principalAmount);
    const r = parseFloat(l.interestRate) / 12;
    const n = l.termMonths;
    return s + (r > 0 ? p * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n);
  }, 0);
  const nextDueDateStr = activeLoans
    .filter((l) => l.nextDueDate)
    .sort((a, b) => new Date(a.nextDueDate!).getTime() - new Date(b.nextDueDate!).getTime())[0]?.nextDueDate;
  const nextDueDateLabel = nextDueDateStr
    ? new Date(nextDueDateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—';

  const kpis: KpiProps[] = [
    {
      label:      'Total Loan Amount',
      value:      `₪${fmt(totalPrincipal)}`,
      subtext:    `Across ${loans.length} loan${loans.length !== 1 ? 's' : ''}`,
      icon:       CircleDollarSign,
      iconBg:     'bg-[#2B4B7C]/10',
      iconColor:  'text-[#2B4B7C]',
    },
    {
      label:      'Outstanding Balance',
      value:      `₪${fmt(totalOutstanding)}`,
      subtext:    `${pctRepaid}% repaid`,
      icon:       TrendingDown,
      iconBg:     'bg-[#3B7BBF]/10',
      iconColor:  'text-[#3B7BBF]',
    },
    {
      label:      'Active Loans',
      value:      activeLoans.length.toString(),
      subtext:    `${loans.filter((l) => l.status === 'CLOSED').length} completed`,
      icon:       Wallet,
      iconBg:     'bg-[#7AB541]/15',
      iconColor:  'text-[#7AB541]',
    },
    {
      label:      'Next Payment',
      value:      `₪${fmt(nextPaymentTotal)}`,
      subtext:    `Due ${nextDueDateLabel}`,
      icon:       CalendarClock,
      iconBg:     'bg-[#2B4B7C]/10',
      iconColor:  'text-[#2B4B7C]',
    },
  ];

  // ─── Payment History chart (last 6 months of paid installments) ───────────
  const monthlyChartData = (() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const amount = allInstallments
        .filter((inst) => {
          if (!['PAID', 'PARTIAL', 'LATE'].includes(inst.status)) return false;
          const paid = new Date(inst.paidAt ?? inst.dueDate);
          return paid.getFullYear() === d.getFullYear() && paid.getMonth() === d.getMonth();
        })
        .reduce((s, inst) => s + parseFloat(inst.totalPaid || '0'), 0);
      return { month: label, amount };
    });
  })();

  // ─── Recent transactions (last 5 paid installments) ──────────────────────
  const recentTransactions = [...allInstallments]
    .filter((inst) => ['PAID', 'PARTIAL', 'LATE'].includes(inst.status))
    .sort((a, b) => new Date(b.paidAt ?? b.dueDate).getTime() - new Date(a.paidAt ?? a.dueDate).getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-5">

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {(loansLoading || appsLoading)
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="py-0 rounded-2xl border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="w-10 h-10 rounded-xl bg-muted animate-pulse mb-4" />
                  <div className="h-3 w-24 bg-muted rounded animate-pulse mb-2" />
                  <div className="h-7 w-16 bg-muted rounded animate-pulse" />
                </CardContent>
              </Card>
            ))
          : kpis.map((kpi) => <KpiCard key={kpi.label} {...kpi} />)
        }
      </div>

      {/* Loan Portfolio Table */}
      <Card className="py-0 rounded-2xl shadow-sm">
        <CardHeader className="pb-3 pt-5 px-5">
          <CardTitle className="text-sm font-medium text-primary">Loan Portfolio</CardTitle>
          <CardDescription className="text-xs">Click a row to view loan details</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {loansLoading ? (
            <div className="px-5 pb-5 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : loans.length === 0 ? (
            <p className="text-[13px] text-muted-foreground px-5 pb-5">No loans yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    {(
                      [
                        ['Loan ID',  'text-left'],
                        ['Type',     'text-left'],
                        ['Amount',   'text-right'],
                        ['Balance',  'text-right'],
                        ['Rate',     'text-center'],
                        ['Monthly',  'text-right'],
                        ['Progress', 'text-left'],
                        ['Status',   'text-left'],
                        ['',         'text-left'],
                      ] as [string, string][]
                    ).map(([h, align]) => (
                      <th
                        key={h}
                        className={`px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-foreground whitespace-nowrap ${align}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan) => {
                    const principal   = parseFloat(loan.principalAmount);
                    const balance     = parseFloat(loan.outstandingPrincipal) + parseFloat(loan.outstandingInterest);
                    const r           = parseFloat(loan.interestRate) / 12;
                    const n           = loan.termMonths;
                    const monthly     = r > 0 ? principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : principal / n;
                    const progress    = principal > 0 ? ((principal - balance) / principal) * 100 : 0;
                    return (
                      <tr
                        key={loan.id}
                        onClick={() => navigate(`/my-loans/${loan.id}`)}
                        className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                      >
                        <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums whitespace-nowrap">
                          {loan.loanNumber ?? loan.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td className="px-5 py-3.5 text-[13px] text-foreground whitespace-nowrap">
                          {loan.productName ?? 'Loan'}
                        </td>
                        <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right whitespace-nowrap">
                          ₪ {fmt(principal)}
                        </td>
                        <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right whitespace-nowrap">
                          {balance > 0 ? `₪ ${fmt(balance)}` : '—'}
                        </td>
                        <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-center whitespace-nowrap">
                          {(parseFloat(loan.interestRate) * 100).toFixed(2)}%
                        </td>
                        <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right whitespace-nowrap">
                          ₪ {fmt(monthly)}
                        </td>
                        <td className="px-5 py-3.5">
                          <ProgressBar value={progress} />
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge className={cn('text-[11px] font-medium border', LOAN_STATUS_BADGE[loan.status])}>
                            {LOAN_STATUS_LABEL[loan.status]}
                          </Badge>
                        </td>
                        <td className="pr-4">
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History + Recent Transactions */}
      <div className="flex flex-col xl:flex-row gap-5">

        {/* Payment History Chart */}
        <Card className="py-0 flex-1 rounded-2xl shadow-sm">
          <CardHeader className="pb-2 pt-5 px-5">
            <CardTitle className="text-sm font-medium text-foreground">Payment History</CardTitle>
            <CardDescription className="text-xs">Monthly payment amounts over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {installmentsLoading ? (
              <div className="h-55 bg-muted rounded animate-pulse" />
            ) : (
              <div className="h-55 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChartData} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e5eb" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'DM Sans' }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'DM Sans' }}
                      tickFormatter={(v) => `₪ ${(v / 1000).toFixed(1)}k`}
                    />
                    <Tooltip
                      formatter={(value: number) => [`₪ ${value.toLocaleString()}`, 'Payment']}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e5eb',
                        borderRadius: '6px',
                        boxShadow: '0 2px 8px rgba(15,27,45,0.06)',
                        fontSize: '12px',
                        fontFamily: 'DM Sans',
                      }}
                    />
                    <Bar dataKey="amount" fill="#2B4B7C" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="py-0 flex-1 rounded-2xl shadow-sm">
          <CardHeader className="pb-2 pt-5 px-5">
            <CardTitle className="text-sm font-medium text-foreground">Recent Transactions</CardTitle>
            <CardDescription className="text-xs">Latest loan payment activity</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {installmentsLoading ? (
              <div className="space-y-2 mt-2">
                {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-muted rounded animate-pulse" />)}
              </div>
            ) : recentTransactions.length === 0 ? (
              <p className="text-[13px] text-muted-foreground mt-2">No transactions yet.</p>
            ) : (
              <div className="flex flex-col">
                {recentTransactions.map((inst, i) => {
                  const isPaid  = inst.status === 'PAID';
                  const isLate  = inst.status === 'LATE';
                  const TxIcon  = isPaid ? CheckCircle2 : isLate ? AlertCircle : Clock;
                  const iconCls = isPaid
                    ? 'text-emerald-500'
                    : isLate
                    ? 'text-destructive'
                    : 'text-amber-500';
                  const date = new Date(inst.paidAt ?? inst.dueDate).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                  });
                  return (
                    <div
                      key={inst.id}
                      className={cn('flex items-center gap-3 py-3', i < recentTransactions.length - 1 && 'border-b border-border')}
                    >
                      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-muted shrink-0">
                        <TxIcon className={cn('w-3.5 h-3.5', iconCls)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-foreground truncate">
                          {(inst as any).loanNumber}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{date}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[13px] font-medium text-foreground tabular-nums">
                          -₪ {fmt(parseFloat(inst.totalPaid || '0'))}
                        </p>
                        <p className="text-[10px] text-muted-foreground tabular-nums">
                          P: ₪ {fmt(parseFloat(inst.principalPaid || '0'))} / I: ₪ {fmt(parseFloat(inst.interestPaid || '0'))}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* Recent Applications */}
      <Card className="py-0 rounded-2xl shadow-sm">
        <CardHeader className="pb-2 pt-5 px-5 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-medium text-foreground">Recent Applications</CardTitle>
            <CardDescription className="text-xs">Latest loan application activity</CardDescription>
          </div>
          <Link
            to="/my-applications"
            className="flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary/80 transition-colors shrink-0"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          {appsLoading ? (
            <div className="space-y-2 mt-2">
              {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-muted rounded animate-pulse" />)}
            </div>
          ) : applications.length === 0 ? (
            <p className="text-[13px] text-muted-foreground mt-2">No applications yet.</p>
          ) : (
            <div className="flex flex-col">
              {applications.slice(0, 5).map((app, i) => (
                <Link
                  key={app.id}
                  to={`/my-applications/${app.id}`}
                  className={cn(
                    'flex items-center gap-3 py-3 hover:bg-muted/50 -mx-2 px-2 rounded-lg transition-colors',
                    i < Math.min(applications.length, 5) - 1 && 'border-b border-border'
                  )}
                >
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-muted shrink-0">
                    <ClipboardList className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground truncate">
                      {app.productName ?? 'Loan Application'}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      ₪ {fmt(parseFloat(app.requestedAmount))}
                      {app.requestedTermMonths ? ` · ${app.requestedTermMonths} months` : ''}
                    </p>
                  </div>
                  <Badge
                    className={cn('text-[11px] font-medium border shrink-0', APP_STATUS_BADGE[app.status])}
                  >
                    {app.status.replace('_', ' ')}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
