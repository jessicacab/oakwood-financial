import { pgTable, text, numeric, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

export const loanProducts = pgTable('loan_products', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  currency: text('currency').notNull().default('USD'),
  minAmount: numeric('min_amount', { precision: 15, scale: 2 }).notNull(),
  maxAmount: numeric('max_amount', { precision: 15, scale: 2 }).notNull(),
  originationFee: numeric('origination_fee', { precision: 6, scale: 4 }).notNull().default('0'),
  lateFeeFixed: numeric('late_fee_fixed', { precision: 15, scale: 2 }).notNull().default('0'),
  lateFeeDailyRate: numeric('late_fee_daily_rate', { precision: 6, scale: 4 }).notNull().default('0'),
  gracePeriodDays: integer('grace_period_days').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Each product can have multiple term options, each with its own interest rate.
 * e.g. 12 months → 5%, 24 months → 7%, 36 months → 9%
 */
export const loanProductTerms = pgTable('loan_product_terms', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  productId: text('product_id')
    .notNull()
    .references(() => loanProducts.id, { onDelete: 'cascade' }),
  termMonths: integer('term_months').notNull(),          // e.g. 12, 24, 36
  interestRate: numeric('interest_rate', { precision: 6, scale: 4 }).notNull(), // annual rate e.g. 0.1200 = 12%/yr
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type LoanProduct = typeof loanProducts.$inferSelect;
export type NewLoanProduct = typeof loanProducts.$inferInsert;

export type LoanProductTerm = typeof loanProductTerms.$inferSelect;
export type NewLoanProductTerm = typeof loanProductTerms.$inferInsert;
