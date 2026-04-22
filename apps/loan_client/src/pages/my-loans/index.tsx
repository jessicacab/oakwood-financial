import { Link, useNavigate } from 'react-router-dom';

import { useMyLoans } from '@/hooks/use-my-loans';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, Wallet } from 'lucide-react';
import type { LoanStatus } from '@/api/my-loans.api';

function loanDisplayStatus(status: LoanStatus): { label: string; className: string } {
  if (status === 'CLOSED') {
    return { label: 'Completed', className: 'bg-muted text-muted-foreground border-border' };
  }
  return { label: 'Active', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
}

function fmt(value: string | number, decimals = 2) {
  return parseFloat(String(value)).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2 min-w-24">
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

export function MyLoansPage() {
  const navigate = useNavigate();
  const { data: loans = [], isLoading } = useMyLoans();

  return (
    <Card className="py-0 rounded-2xl shadow-sm">
      <CardHeader className="pb-3 pt-5 px-5">
        <CardTitle className="text-sm font-medium text-primary">Loan Portfolio</CardTitle>
        <CardDescription className="text-xs">Click a row to view loan details</CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {isLoading ? (
          <div className="px-5 pb-5 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : loans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-5 text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-muted mb-4">
              <Wallet className="w-5 h-5 text-muted-foreground" />
            </div>
            <p className="text-[14px] font-medium text-foreground mb-1">No loans yet</p>
            <p className="text-[12px] text-muted-foreground mb-5">
              Once your application is approved, your loan will appear here.
            </p>
            <Link
              to="/apply"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
            >
              Apply Now
            </Link>
          </div>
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
                  const principal = parseFloat(loan.principalAmount);
                  const balance   = parseFloat(loan.outstandingPrincipal) + parseFloat(loan.outstandingInterest);
                  const monthly   = parseFloat(loan.fixedMonthlyPayment);
                  const progress  = principal > 0 ? ((principal - balance) / principal) * 100 : 0;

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
                        ₪ {fmt(principal, 0)}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-foreground tabular-nums text-right whitespace-nowrap">
                        {balance > 0 ? `₪ ${fmt(balance, 0)}` : '—'}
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
                        {(() => { const s = loanDisplayStatus(loan.status); return (
                          <Badge className={cn('text-[11px] font-medium border', s.className)}>
                            {s.label}
                          </Badge>
                        ); })()}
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
  );
}
