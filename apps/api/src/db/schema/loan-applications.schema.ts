import { pgTable, text, numeric, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';
import { loanProducts, loanProductTerms } from './loan-products.schema';

export const applicationNoteVisibilityEnum = pgEnum('application_note_visibility', [
  'INTERNAL',
  'CUSTOMER',
]);

export const applicationStatusEnum = pgEnum('application_status', [
  'DRAFT',
  'SUBMITTED',
  'IN_REVIEW',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
]);

export const loanApplications = pgTable('loan_applications', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  applicationNumber: text('application_number').unique(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  productId: text('product_id')
    .notNull()
    .references(() => loanProducts.id),
  termId: text('term_id')
    .notNull()
    .references(() => loanProductTerms.id),
  requestedAmount: numeric('requested_amount', { precision: 15, scale: 2 }).notNull(),
  declaredIncome: numeric('declared_income', { precision: 15, scale: 2 }),
  declaredExpenses: numeric('declared_expenses', { precision: 15, scale: 2 }),
  purpose: text('purpose'),
  status: applicationStatusEnum('status').notNull().default('SUBMITTED'),
  submittedAt: timestamp('submitted_at'),
  decidedAt: timestamp('decided_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const applicationNotes = pgTable('application_notes', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  applicationId: text('application_id')
    .notNull()
    .references(() => loanApplications.id, { onDelete: 'cascade' }),
  authorId: text('author_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  visibility: applicationNoteVisibilityEnum('visibility').notNull().default('INTERNAL'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type LoanApplication = typeof loanApplications.$inferSelect;
export type NewLoanApplication = typeof loanApplications.$inferInsert;
export type ApplicationNote = typeof applicationNotes.$inferSelect;
export type NewApplicationNote = typeof applicationNotes.$inferInsert;
