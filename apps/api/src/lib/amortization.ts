/**
 * Spitzer (standard annuity) amortization calculator.
 *
 * The monthly payment (M) is fixed for the life of the loan:
 *   M = P × r / (1 − (1 + r)^−n)   where r = annualRate / 12
 *
 * Each installment splits M into:
 *   interestDue  = remainingPrincipal × r        ← shrinks each month
 *   principalDue = M − interestDue               ← grows each month
 *
 * The interest RATE is fixed (from loan_product_terms.interestRate, stored as annual decimal),
 * but the interest AMOUNT decreases each period because it is applied
 * to the declining outstanding balance.
 */

export interface AmortizationRow {
  installmentNumber: number;
  dueDate: Date;
  principalDue: string; // numeric string, 2 dp — matches DB numeric(15,2)
  interestDue: string;
  feesDue: string;      // always '0.00' for now — see TODO in schema
  totalDue: string;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Returns one row per installment, sorted by installmentNumber ascending.
 *
 * @param principal    - Loan principal amount (e.g. 10000)
 * @param annualRate   - Annual interest rate as a decimal (e.g. 0.12 for 12%/yr)
 * @param termMonths   - Number of monthly installments (e.g. 12)
 * @param startDate    - Loan start date; installment 1 due = startDate + 1 month
 */
export function calculateAmortizationSchedule(
  principal: number,
  annualRate: number,
  termMonths: number,
  startDate: Date,
): AmortizationRow[] {
  const r = annualRate / 12; // convert annual decimal to monthly decimal
  const n = termMonths;

  // Fixed monthly payment (zero-rate edge case: equal principal splits)
  const monthlyPayment =
    r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));

  const schedule: AmortizationRow[] = [];
  let remainingBalance = round2(principal);

  for (let i = 1; i <= n; i++) {
    const interestDue = round2(remainingBalance * r);

    // Last installment: pay the exact remaining balance to close to zero
    const principalDue = i === n ? remainingBalance : round2(monthlyPayment - interestDue);

    // TODO: feesDue — add per-installment fee logic here once fee rules are defined
    const feesDue = 0;
    const totalDue = round2(principalDue + interestDue + feesDue);

    // Due date advances by i calendar months from startDate
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);

    schedule.push({
      installmentNumber: i,
      dueDate,
      principalDue: principalDue.toFixed(2),
      interestDue: interestDue.toFixed(2),
      feesDue: feesDue.toFixed(2),
      totalDue: totalDue.toFixed(2),
    });

    remainingBalance = round2(remainingBalance - principalDue);
  }

  return schedule;
}
