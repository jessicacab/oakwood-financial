import { pgTable, text, integer, timestamp, pgEnum, jsonb } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';
import { loanApplications } from './loan-applications.schema';
import { userLoans } from './user-loans.schema';

export const documentTypeEnum = pgEnum('document_type', [
  'ID',
  'PROOF_OF_ADDRESS',
  'BANK_STATEMENT',
  'CONTRACT',
  'OTHER',
]);

export const documentStatusEnum = pgEnum('document_status', [
  'UPLOADED',
  'VERIFIED',
  'REJECTED',
]);

export const loanDocuments = pgTable('loan_documents', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  loanId: text('loan_id').references(() => userLoans.id, { onDelete: 'set null' }),
  applicationId: text('application_id').references(() => loanApplications.id, { onDelete: 'set null' }),
  type: documentTypeEnum('type').notNull(),
  storageProvider: text('storage_provider').notNull(), // e.g. S3, GCS, local
  storageKey: text('storage_key').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  checksum: text('checksum'),
  status: documentStatusEnum('status').notNull().default('UPLOADED'),
  metadata: jsonb('metadata'),
  uploadedBy: text('uploaded_by')
    .notNull()
    .references(() => user.id),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

export type LoanDocument = typeof loanDocuments.$inferSelect;
export type NewLoanDocument = typeof loanDocuments.$inferInsert;
