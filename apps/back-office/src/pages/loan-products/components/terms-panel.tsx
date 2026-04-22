import { useState } from 'react';
import type { LoanProduct } from '@/types/loan-product.types';
import { useAddLoanProductTerm, useDeleteLoanProductTerm, useLoanProductTerms } from '@/hooks';

interface TermsPanelProps {
  product: LoanProduct;
}

function fmtRate(val: string) {
  return `${(parseFloat(val) * 100).toFixed(2)}%`;
}

export function TermsPanel({ product }: TermsPanelProps) {
  // Live query so adding/removing terms immediately updates the list
  const { data: terms = [], isLoading } = useLoanProductTerms(product.id);
  const { mutate: addTerm, isPending: isAdding } = useAddLoanProductTerm();
  const { mutate: deleteTerm, isPending: isDeleting } = useDeleteLoanProductTerm();

  const [newTerm, setNewTerm] = useState({ termMonths: 12, interestRate: 12 });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addTerm({
      productId: product.id,
      termMonths: newTerm.termMonths,
      interestRate: newTerm.interestRate / 100,
      isActive: true,
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
        Terms for <span className="text-indigo-600 capitalize">{product.name}</span>
      </h3>

      {/* Existing terms */}
      {isLoading ? (
        <p className="text-xs text-neutral-400 italic">Loading terms…</p>
      ) : terms.length === 0 ? (
        <p className="text-xs text-neutral-400 italic">No terms defined yet.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-neutral-100 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-100 text-xs">
              <tr>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Term (months)</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Yearly Interest Rate</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Status</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-neutral-400"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {terms
                .slice()
                .sort((a, b) => a.termMonths - b.termMonths)
                .map((term) => (
                  <tr key={term.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-neutral-800">{term.termMonths} mo</td>
                    <td className="px-4 py-2.5 text-indigo-600 font-medium">{fmtRate(term.interestRate)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        term.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                      }`}>
                        {term.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        className="text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-40"
                        disabled={isDeleting}
                        onClick={() => {
                          if (confirm(`Delete ${term.termMonths}-month term?`)) {
                            deleteTerm({ productId: product.id, termId: term.id });
                          }
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add new term */}
      <form onSubmit={handleAdd} className="flex items-end gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1">Term (months)</label>
          <input
            type="number"
            min={1}
            step={1}
            required
            value={newTerm.termMonths}
            onChange={(e) => setNewTerm((p) => ({ ...p, termMonths: parseInt(e.target.value) || 1 }))}
            className="w-24 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-colors bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1">Yearly Rate (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            step={0.1}
            required
            value={newTerm.interestRate}
            onChange={(e) => setNewTerm((p) => ({ ...p, interestRate: parseFloat(e.target.value) || 0 }))}
            className="w-36 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-colors bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={isAdding}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {isAdding ? 'Adding…' : '+ Add Term'}
        </button>
      </form>
    </div>
  );
}
