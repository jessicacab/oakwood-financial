import { useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMyLoan, useLoanSchedule } from '@/hooks/use-my-loans';
import { useApplicationDocuments } from '@/hooks/use-loan-applications';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Download,
  FileText,
  Calendar,
  CircleDollarSign,
  Percent,
  CreditCard,
  TrendingDown,
  Building2,
  CheckCircle2,
  AlertCircle,
  Paperclip,
  ExternalLink,
} from 'lucide-react';
import type { LoanStatus, InstallmentStatus } from '@/api/my-loans.api';
import type { ApplicationDocument } from '@/api/loan-applications.api';

// ─── Status badges ─────────────────────────────────────────────────────────

function loanDisplayStatus(status: LoanStatus): { label: string; className: string } {
  if (status === 'CLOSED') {
    return { label: 'Completed', className: 'bg-muted text-muted-foreground border-border' };
  }
  return { label: 'Active', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
}

const INST_STATUS_BADGE: Record<InstallmentStatus, string> = {
  UPCOMING: 'bg-muted text-muted-foreground border-border',
  DUE:      'bg-amber-50 text-amber-700 border-amber-200',
  PARTIAL:  'bg-blue-50 text-blue-700 border-blue-200',
  PAID:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  LATE:     'bg-red-50 text-red-700 border-red-200',
  WAIVED:   'bg-muted text-muted-foreground border-border',
};

// ─── Helpers ───────────────────────────────────────────────────────────────

function fmt(value: string | number, decimals = 2) {
  const n = parseFloat(String(value));
  if (isNaN(n)) return '—';
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function fmtDate(dateStr?: string | null, opts?: Intl.DateTimeFormatOptions) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', opts ?? {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

// ─── Sub-components ────────────────────────────────────────────────────────

function DetailRow({ label, value, mono, highlight }: {
  label: string; value: string; mono?: boolean; highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span className={cn(
        'text-[12px] font-medium tabular-nums',
        mono && 'font-mono',
        highlight ? 'text-foreground font-semibold' : 'text-foreground',
      )}>
        {value}
      </span>
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] text-muted-foreground uppercase tracking-[0.1em] font-medium">{label}</span>
      <span className="text-[15px] font-semibold text-foreground tabular-nums">{value}</span>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export function LoanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: loan, isLoading, isError } = useMyLoan(id!);
  const { data: schedule = [], isLoading: scheduleLoading } = useLoanSchedule(id!);
  const { data: documents = [], isLoading: docsLoading } = useApplicationDocuments(loan?.applicationId ?? '');

  const principal    = loan ? parseFloat(loan.principalAmount) : 0;
  const r            = loan ? parseFloat(loan.interestRate) / 12 : 0;
  const n            = loan?.termMonths ?? 0;
  const monthly      = loan ? parseFloat(loan.fixedMonthlyPayment) : 0;
  const nextRepaymentAmount = schedule.find((i) => ['UPCOMING', 'DUE'].includes(i.status))?.totalDue ?? 0;
  const outstanding  = loan
    ? parseFloat(loan.outstandingPrincipal) + parseFloat(loan.outstandingInterest) + parseFloat(loan.outstandingFees || '0')
    : 0;
  const progress     = principal > 0 ? Math.min(100, ((principal - parseFloat(loan?.outstandingPrincipal ?? '0')) / principal) * 100) : 0;

  const paidInstallments    = schedule.filter((i) => ['PAID', 'PARTIAL', 'LATE'].includes(i.status));
  const upcomingInstallments = schedule.filter((i) => ['UPCOMING', 'DUE'].includes(i.status));
  const completedPayments    = paidInstallments.length;
  const remainingPayments    = upcomingInstallments.length;
  const totalInterestPaid    = paidInstallments.reduce((s, i) => s + parseFloat(i.interestPaid || '0'), 0);
  const totalInterestRemain  = upcomingInstallments.reduce((s, i) => s + parseFloat(i.interestDue), 0);
  const paidAmount           = paidInstallments.reduce((s, i) => s + parseFloat(i.totalPaid || '0'), 0);
  const totalCost            = principal + totalInterestPaid + totalInterestRemain;

  const annualRate       = loan ? parseFloat(loan.interestRate) * 100 : 0; // annual decimal × 100 = annual %

  const exportCSV = useCallback(() => {
    if (!loan) return;
    const rows = [
      ['Oakwood Financial - Loan Statement'],
      ['Generated', new Date().toLocaleDateString('en-US')],
      [],
      ['LOAN INFORMATION'],
      ['Loan ID', loan.loanNumber ?? loan.id],
      ['Type', loan.productName ?? 'Loan'],
      ['Status', loanDisplayStatus(loan.status).label],
      [],
      ['FINANCIAL DETAILS'],
      ['Principal', `₪ ${fmt(principal)}`],
      ['Outstanding Balance', `₪ ${fmt(outstanding)}`],
      ['Amount Paid', `₪ ${fmt(paidAmount)}`],
      ['Monthly Payment', `₪ ${fmt(monthly)}`],
      ['Interest Rate', `${(parseFloat(loan.interestRate) * 100).toFixed(2)}%`],
      ['Total Interest Paid', `₪ ${fmt(totalInterestPaid)}`],
      ['Interest Remaining', `₪ ${fmt(totalInterestRemain)}`],
      ['Total Cost', `₪ ${fmt(totalCost)}`],
      [],
      ['TERM'],
      ['Start Date', fmtDate(loan.startDate)],
      ['Disbursed', fmtDate(loan.disbursedAt)],
      ['Term', `${n} months`],
      ['Next Due', fmtDate(loan.nextDueDate)],
      [],
      ['PAYMENT HISTORY'],
      ['#', 'Due Date', 'Total Due', 'Total Paid', 'Principal Paid', 'Interest Paid', 'Status'],
      ...paidInstallments.map((i) => [
        i.installmentNumber.toString(),
        fmtDate(i.dueDate),
        `₪ ${fmt(i.totalDue)}`,
        `₪ ${fmt(i.totalPaid)}`,
        `₪ ${fmt(i.principalPaid || '0')}`,
        `₪ ${fmt(i.interestPaid || '0')}`,
        i.status,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${loan.loanNumber ?? loan.id}_statement.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }, [loan, paidInstallments, principal, outstanding, paidAmount, monthly, totalInterestPaid, totalInterestRemain, totalCost, n]);

  const exportPDF = useCallback(() => {
    if (!loan) return;
    const html = `<!DOCTYPE html><html><head><title>Loan Statement - ${loan.loanNumber ?? loan.id}</title>
    <style>
      body{font-family:'Helvetica Neue',Arial,sans-serif;color:#0f1b2d;padding:40px;max-width:800px;margin:0 auto;font-size:13px}
      h1{font-size:22px;margin-bottom:4px}
      h2{font-size:11px;color:#64748b;margin-top:28px;margin-bottom:10px;border-bottom:1px solid #e2e5eb;padding-bottom:8px;text-transform:uppercase;letter-spacing:1px;font-weight:600}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 20px}
      .row{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #f1f3f7}
      .label{color:#64748b;font-size:12px}.value{font-weight:500;font-size:12px}
      .logo{font-size:18px;font-weight:700;color:#2B4B7C}
    </style></head><body>
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;border-bottom:2px solid #2B4B7C;padding-bottom:16px">
      <div><div class="logo">Oakwood Financial</div><div style="color:#64748b;font-size:12px">Loan Statement</div></div>
      <div style="text-align:right;font-size:11px;color:#64748b">Generated: ${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</div>
    </div>
    <h2>Loan Information</h2>
    <div class="grid">
      <div class="row"><span class="label">Loan ID</span><span class="value">${loan.loanNumber ?? loan.id}</span></div>
      <div class="row"><span class="label">Type</span><span class="value">${loan.productName ?? 'Loan'}</span></div>
      <div class="row"><span class="label">Status</span><span class="value">${loanDisplayStatus(loan.status).label}</span></div>
      <div class="row"><span class="label">Term</span><span class="value">${n} months</span></div>
    </div>
    <h2>Financial Summary</h2>
    <div class="grid">
      <div class="row"><span class="label">Principal</span><span class="value">₪ ${fmt(principal)}</span></div>
      <div class="row"><span class="label">Outstanding</span><span class="value">₪ ${fmt(outstanding)}</span></div>
      <div class="row"><span class="label">Amount Paid</span><span class="value">₪ ${fmt(paidAmount)}</span></div>
      <div class="row"><span class="label">Monthly Payment</span><span class="value">₪ ${fmt(monthly)}</span></div>
      <div class="row"><span class="label">Interest Rate</span><span class="value">${(parseFloat(loan.interestRate)*100).toFixed(2)}%</span></div>
      <div class="row"><span class="label">Interest Paid</span><span class="value">₪ ${fmt(totalInterestPaid)}</span></div>
      <div class="row"><span class="label">Interest Remaining</span><span class="value">₪ ${fmt(totalInterestRemain)}</span></div>
    </div>
    ${paidInstallments.length > 0 ? `
    <h2>Payment History</h2>
    <div style="font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;display:grid;grid-template-columns:2fr 1fr 1fr 1fr 1fr;background:#f8f9fb;padding:6px 10px">#&nbsp;&nbsp;Date&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Total Paid&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Principal&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Interest&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Status</div>
    ${paidInstallments.map((i)=>`<div style="font-size:12px;display:grid;grid-template-columns:2fr 1fr 1fr 1fr 1fr;padding:6px 10px;border-bottom:1px solid #f1f3f7">${i.installmentNumber}&nbsp;&nbsp;${fmtDate(i.dueDate,{month:'short',day:'numeric',year:'numeric'})}&nbsp;&nbsp;₪${fmt(i.totalPaid)}&nbsp;&nbsp;₪${fmt(i.principalPaid||'0')}&nbsp;&nbsp;₪${fmt(i.interestPaid||'0')}&nbsp;&nbsp;${i.status}</div>`).join('')}
    ` : ''}
    </body></html>`;
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.print(); }
  }, [loan, paidInstallments, principal, outstanding, paidAmount, monthly, totalInterestPaid, totalInterestRemain, n]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="py-0 rounded-2xl shadow-sm">
            <CardContent className="p-5">
              <div className="h-24 bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError || !loan) {
    return <p className="text-[13px] text-destructive">Loan not found.</p>;
  }

  return (
    <div className="flex flex-col gap-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-foreground font-serif">
                {loan.productName ?? 'Loan'}
              </h3>
              {(() => { const s = loanDisplayStatus(loan.status); return (
                <Badge className={cn('text-[11px] font-medium border', s.className)}>
                  {s.label}
                </Badge>
              ); })()}
            </div>
            <p className="text-[12px] text-muted-foreground font-mono tabular-nums">
              {loan.loanNumber ?? loan.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 pl-10 sm:pl-0">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-card text-[12px] font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={exportPDF}
            className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-card text-[12px] font-medium text-foreground hover:bg-muted transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Repayment Progress */}
      <Card className="py-0 rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-muted-foreground uppercase tracking-wide font-medium">
                Repayment Progress
              </span>
              <span className="text-[13px] font-semibold text-foreground tabular-nums">
                {progress.toFixed(1)}%
              </span>
            </div>
            {/* Progress bar */}
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
              <span>₪ {fmt(paidAmount)} paid</span>
              <span>₪ {fmt(outstanding)} remaining</span>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatBlock label="Payments Made" value={`${completedPayments} / ${n}`} />
            <StatBlock label="Months Remaining" value={remainingPayments.toString()} />
            <StatBlock label="Next Payment" value={`₪ ${fmt(nextRepaymentAmount)}`} />
            <StatBlock
              label="Due Date"
              value={fmtDate(loan.nextDueDate, { month: 'short', day: 'numeric' })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Financial Details */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground flex items-center gap-2">
              <CircleDollarSign className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Financial Details
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 flex flex-col gap-2">
            <DetailRow label="Original Loan Amount" value={`₪ ${fmt(principal)}`} />
            <DetailRow label="Outstanding Balance"   value={`₪ ${fmt(outstanding)}`} />
            <DetailRow label="Total Amount Paid"     value={`₪ ${fmt(paidAmount)}`} />
            <Separator className="my-1" />
            <DetailRow label="Monthly Payment"  value={`₪ ${fmt(monthly)}`} />
            <DetailRow label="Total Cost of Loan" value={`₪ ${fmt(totalCost)}`} highlight />
          </CardContent>
        </Card>

        {/* Interest & Fees */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground flex items-center gap-2">
              <Percent className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Interest &amp; Fees
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 flex flex-col gap-2">
            {/* <DetailRow label="Interest Rate (Monthly)" value={`${(monthlyRate * 100).toFixed(2)}%`} />
            <DetailRow label="Annual Interest Rate"    value={`${annualRate.toFixed(2)}%`} /> */}
            <Separator className="my-1" />
            <DetailRow label="Total Interest Paid"  value={`₪ ${fmt(totalInterestPaid)}`} />
            <DetailRow label="Interest Remaining"   value={`₪ ${fmt(totalInterestRemain)}`} />
          </CardContent>
        </Card>

        {/* Term & Schedule */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Term &amp; Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 flex flex-col gap-2">
            <DetailRow label="Start Date"    value={fmtDate(loan.startDate)} />
            <DetailRow label="Disbursed"     value={fmtDate(loan.disbursedAt)} />
            <DetailRow label="Closed"        value={fmtDate(loan.closedAt)} />
            <Separator className="my-1" />
            <DetailRow label="Total Term"       value={`${n} months`} />
            <DetailRow label="Completed"        value={`${completedPayments} months`} />
            <DetailRow label="Remaining"        value={`${remainingPayments} months`} />
            <Separator className="my-1" />
            <DetailRow label="Next Payment Date" value={fmtDate(loan.nextDueDate)} />
          </CardContent>
        </Card>

        {/* Loan Information */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Loan Information
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 flex flex-col gap-2">
            <DetailRow label="Loan Number"    value={loan.loanNumber ?? '—'} mono />
            <DetailRow label="Application No." value={loan.applicationNumber ?? loan.applicationId} mono />
            <DetailRow label="Loan Type"      value={loan.productName ?? 'Loan'} />
            <Separator className="my-1" />
            <DetailRow label="Currency" value={loan.currency ?? 'ILS'} />
            <div className="flex items-center justify-between py-1">
              <span className="text-[12px] text-muted-foreground">Status</span>
              <div className="flex items-center gap-1.5">
                {loan.status !== 'CLOSED' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[12px] font-medium text-emerald-600">Active</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[12px] font-medium text-muted-foreground">Completed</span>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Payment History / Repayment Schedule */}
      <Card className="py-0 rounded-2xl shadow-sm">
        <CardHeader className="pb-3 pt-5 px-5">
          <CardTitle className="text-[13px] font-medium text-foreground flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
            Repayment Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {scheduleLoading ? (
            <div className="px-5 pb-5 space-y-2">
              {[1, 2, 3].map((i) => <div key={i} className="h-10 bg-muted rounded animate-pulse" />)}
            </div>
          ) : schedule.length === 0 ? (
            <p className="text-[13px] text-muted-foreground px-5 pb-5">No schedule available yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    {(
                      [
                        ['#',          'text-left'],
                        ['Due Date',   'text-left'],
                        ['Principal',  'text-right'],
                        ['Interest',   'text-right'],
                        ['Total Due',  'text-right'],
                        ['Paid',       'text-right'],
                        ['Status',     'text-left'],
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
                  {schedule.map((inst) => (
                    <tr key={inst.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="px-5 py-3.5 text-[13px] text-foreground">{inst.installmentNumber}</td>
                      <td className="px-5 py-3.5 text-[13px] text-foreground">
                        {fmtDate(inst.dueDate, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right">
                        ₪ {fmt(inst.principalDue)}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right">
                        ₪ {fmt(inst.interestDue)}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right">
                        ₪ {fmt(inst.totalDue)}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right">
                        ₪ {fmt(inst.totalPaid)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge className={cn('text-[10px] font-medium border', INST_STATUS_BADGE[inst.status])}>
                          {inst.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loan Summary (active only) */}
      {(loan.status === 'ACTIVE' || loan.status === 'DISBURSED') && (
        <Card className="py-0 rounded-2xl bg-muted/30 border-border shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded bg-primary/5 flex items-center justify-center shrink-0">
                <TrendingDown className="w-4 h-4 text-primary" strokeWidth={1.5} />
              </div>
              <div>
                <h4 className="text-[13px] font-medium text-foreground mb-1">Loan Summary</h4>
                <p className="text-[12px] text-muted-foreground leading-relaxed">
                  You have{' '}
                  <span className="font-medium text-foreground">{remainingPayments} months</span> remaining
                  with a balance of{' '}
                  <span className="font-medium text-foreground">₪ {fmt(outstanding)}</span>.
                  Total interest remaining is{' '}
                  <span className="font-medium text-foreground">₪ {fmt(totalInterestRemain)}</span>.
                  At{' '}
                  <span className="font-medium text-foreground">₪ {fmt(monthly)}/mo</span>,
                  full payoff by{' '}
                  <span className="font-medium text-foreground">{fmtDate(loan.closedAt ?? schedule[schedule.length - 1]?.dueDate)}</span>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents */}
      {loan.applicationId && (
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Documents {documents.length > 0 && `(${documents.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {docsLoading ? (
              <div className="flex flex-col gap-2 animate-pulse">
                <div className="h-10 bg-muted rounded-lg" />
                <div className="h-10 bg-muted rounded-lg" />
              </div>
            ) : documents.length === 0 ? (
              <p className="text-[12px] text-muted-foreground">No documents on file.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {documents.map((doc: ApplicationDocument) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[12px] font-medium text-foreground truncate">{doc.fileName}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{doc.type}</p>
                      </div>
                    </div>
                    {doc.signedUrl && (
                      <a
                        href={doc.signedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline shrink-0 ml-3"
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
  );
}
