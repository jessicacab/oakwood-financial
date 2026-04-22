/**
 * Spitzer (standard annuity) amortization calculator.
 *
 * The monthly payment (M) is fixed for the life of the loan:
 *   M = P × r / (1 − (1 + r)^−n)
 *
 * Each installment splits M into:
 *   interestDue  = remainingPrincipal × r        ← shrinks each month
 *   principalDue = M − interestDue               ← grows each month
 *
 * The interest RATE is fixed (from loan_product_terms.interestRate),
 * but the interest AMOUNT decreases each period because it is applied
 * to the declining outstanding balance.
 */
export interface AmortizationRow {
    installmentNumber: number;
    dueDate: Date;
    principalDue: string;
    interestDue: string;
    feesDue: string;
    totalDue: string;
}
/**
 * Returns one row per installment, sorted by installmentNumber ascending.
 *
 * @param principal    - Loan principal amount (e.g. 10000)
 * @param monthlyRate  - Monthly interest rate as a decimal (e.g. 0.025 for 2.5%)
 * @param termMonths   - Number of monthly installments (e.g. 12)
 * @param startDate    - Loan start date; installment 1 due = startDate + 1 month
 */
export declare function calculateAmortizationSchedule(principal: number, monthlyRate: number, termMonths: number, startDate: Date): AmortizationRow[];
//# sourceMappingURL=amortization.d.ts.map