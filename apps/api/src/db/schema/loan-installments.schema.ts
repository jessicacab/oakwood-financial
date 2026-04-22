import { pgTable, text, numeric, integer, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { userLoans } from './user-loans.schema';

export const installmentStatusEnum = pgEnum('installment_status', [
  'UPCOMING',
  'DUE',
  'PARTIAL',
  'PAID',
  'LATE',
  'WAIVED',
]);

export const loanInstallments = pgTable('loan_installments', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  loanId: text('loan_id')
    .notNull()
    .references(() => userLoans.id, { onDelete: 'cascade' }),
  installmentNumber: integer('installment_number').notNull(),
  dueDate: timestamp('due_date').notNull(),

  principalDue: numeric('principal_due', { precision: 15, scale: 2 }).notNull(),
  interestDue: numeric('interest_due', { precision: 15, scale: 2 }).notNull(),
  // TODO: feesDue will be populated per-installment when late-fee / origination-fee
  //       per-installment logic is implemented. Currently always 0.
  feesDue: numeric('fees_due', { precision: 15, scale: 2 }).notNull().default('0'),
  totalDue: numeric('total_due', { precision: 15, scale: 2 }).notNull(),

  principalPaid: numeric('principal_paid', { precision: 15, scale: 2 }).notNull().default('0'),
  interestPaid: numeric('interest_paid', { precision: 15, scale: 2 }).notNull().default('0'),
  feesPaid: numeric('fees_paid', { precision: 15, scale: 2 }).notNull().default('0'),
  totalPaid: numeric('total_paid', { precision: 15, scale: 2 }).notNull().default('0'),

  status: installmentStatusEnum('status').notNull().default('UPCOMING'),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type LoanInstallment = typeof loanInstallments.$inferSelect;
export type NewLoanInstallment = typeof loanInstallments.$inferInsert;
