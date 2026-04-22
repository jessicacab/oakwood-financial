import { pgTable, text, numeric, integer, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';
import { loanApplications } from './loan-applications.schema';
import { loanProducts } from './loan-products.schema';

export const loanStatusEnum = pgEnum('loan_status', [
  'PENDING_DISBURSE',
  'DISBURSED',
  'ACTIVE',
  'DELINQUENT',
  'CLOSED',
  'DEFAULTED',
]);

export const userLoans = pgTable('user_loans', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  loanNumber: text('loan_number').unique(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id),
  applicationId: text('application_id')
    .notNull()
    .unique()
    .references(() => loanApplications.id),
  productId: text('product_id')
    .notNull()
    .references(() => loanProducts.id),

  // Snapshots from the product at disbursement time
  principalAmount: numeric('principal_amount', { precision: 15, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('USD'),
  termMonths: integer('term_months').notNull(),
  interestRate: numeric('interest_rate', { precision: 6, scale: 4 }).notNull(),
  apr: numeric('apr', { precision: 6, scale: 4 }),
  originationFee: numeric('origination_fee', { precision: 6, scale: 4 }).notNull(),

  status: loanStatusEnum('status').notNull().default('PENDING_DISBURSE'),
  startDate: timestamp('start_date'),
  disbursedAt: timestamp('disbursed_at'),
  closedAt: timestamp('closed_at'),

  // Running balances
  fixedMonthlyPayment: numeric('fixed_monthly_payment', { precision: 15, scale: 2 }),
  outstandingPrincipal: numeric('outstanding_principal', { precision: 15, scale: 2 }).notNull(),
  outstandingInterest: numeric('outstanding_interest', { precision: 15, scale: 2 }).notNull().default('0'),
  outstandingFees: numeric('outstanding_fees', { precision: 15, scale: 2 }).notNull().default('0'),

  nextDueDate: timestamp('next_due_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type UserLoan = typeof userLoans.$inferSelect;
export type NewUserLoan = typeof userLoans.$inferInsert;
