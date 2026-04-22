import type { Loan } from '@/types/loan.types';

interface RecentLoansProps {
  loans: Loan[];
}

const statusStyles: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700',
  paid: 'bg-indigo-50 text-indigo-700',
  defaulted: 'bg-red-50 text-red-600',
};

export function RecentLoans({ loans }: RecentLoansProps) {
  return (
    <div className="rounded-xl bg-white border border-neutral-100">
      <div className="px-6 py-4 border-b border-neutral-100">
        <h2 className="text-sm font-semibold text-neutral-900">Recent Loans</h2>
      </div>
      <div className="divide-y divide-neutral-50">
        {loans.length === 0 && (
          <p className="px-6 py-5 text-sm text-neutral-400">No loans found.</p>
        )}
        {loans.slice(0, 5).map((loan) => (
          <div key={loan.id} className="flex items-center justify-between px-6 py-3.5">
            <div>
              <p className="text-sm font-medium text-neutral-800">{loan.id}</p>
              <p className="text-xs text-neutral-400 mt-0.5">
                ${loan.principal.toLocaleString()}
              </p>
            </div>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                statusStyles[loan.status] ?? 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {loan.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
