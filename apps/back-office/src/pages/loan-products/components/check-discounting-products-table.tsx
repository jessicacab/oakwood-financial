export interface CheckDiscountingRate {
  id: string;
  amountRangeLabel: string;
  minAmount: number;
  maxAmount: number | null;
  rates: Record<number, number>; // months -> interest rate %
}

const MONTHS = [1, 2, 3, 4, 5, 6];

export const checkDiscountingRates: CheckDiscountingRate[] = [
  {
    id: '1',
    amountRangeLabel: '₪1 – ₪10,000',
    minAmount: 1,
    maxAmount: 10000,
    rates: { 1: 1.5, 2: 2.0, 3: 2.5, 4: 3.0, 5: 3.5, 6: 4.0 },
  },
  {
    id: '2',
    amountRangeLabel: '₪10,001 – ₪25,000',
    minAmount: 10001,
    maxAmount: 25000,
    rates: { 1: 1.3, 2: 1.8, 3: 2.2, 4: 2.7, 5: 3.1, 6: 3.6 },
  },
  {
    id: '3',
    amountRangeLabel: '₪25,001 – ₪50,000',
    minAmount: 25001,
    maxAmount: 50000,
    rates: { 1: 1.1, 2: 1.5, 3: 1.9, 4: 2.3, 5: 2.7, 6: 3.1 },
  },
  {
    id: '4',
    amountRangeLabel: '₪50,001 – ₪100,000',
    minAmount: 50001,
    maxAmount: 100000,
    rates: { 1: 0.9, 2: 1.3, 3: 1.6, 4: 2.0, 5: 2.3, 6: 2.7 },
  },
  {
    id: '5',
    amountRangeLabel: '₪100,001+',
    minAmount: 100001,
    maxAmount: null,
    rates: { 1: 0.7, 2: 1.0, 3: 1.3, 4: 1.6, 5: 1.9, 6: 2.2 },
  },
];

export function CheckDiscountingProductsTable() {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <p className="text-sm text-neutral-500">
          Interest rates applied per check amount range and discounting period (months).
        </p>
      </div>

      <div className="rounded-xl border border-neutral-100 overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-100">
            <tr>
              <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400 min-w-[180px]">
                Amount Range
              </th>
              {MONTHS.map((m) => (
                <th
                  key={m}
                  className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
                >
                  {m} {m === 1 ? 'Month' : 'Months'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {checkDiscountingRates.map((row) => (
              <tr key={row.id} className="hover:bg-neutral-50 transition-colors">
                <td className="px-4 py-3 font-medium text-neutral-800">
                  {row.amountRangeLabel}
                </td>
                {MONTHS.map((m) => (
                  <td key={m} className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                      {row.rates[m].toFixed(1)}%
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-neutral-400">
        * Rates are applied on the face value of the check. Final fee = check amount × rate.
      </p>
    </div>
  );
}
