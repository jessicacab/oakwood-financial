import {
  pgTable,
  pgEnum,
  text,
  numeric,
  integer,
  boolean,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';
import { user } from './auth.schema';

// ─── Enums ────────────────────────────────────────────────────────────────────

export const checkDiscountingStatusEnum = pgEnum('check_discounting_status', [
  'PENDING',
  'IN_PROCESS',
  'WAITING_FOR_DOCUMENTS',
  'FOLLOW_UP_LATER',
  'LIMIT_EXCEEDED',
  'APPROVED',
  'REJECTED',
  'COMPLETED',
  'CANCELLED',
]);

export const checkTypeEnum = pgEnum('check_type', ['PERSONAL', 'BUSINESS']);

export const checkDocumentTypeEnum = pgEnum('check_document_type', [
  'CHECK_SCAN',
  'ID_DOCUMENT',
  'BUSINESS_LICENSE',
  'BANK_STATEMENT',
  'OTHER',
]);

export const checkDocumentStatusEnum = pgEnum('check_document_status', [
  'UPLOADED',
  'VERIFIED',
  'REJECTED',
]);

export const checkNoteVisibilityEnum = pgEnum('check_note_visibility', [
  'INTERNAL',
  'CUSTOMER',
]);

export const checkAuditEventEnum = pgEnum('check_audit_event', [
  'REQUEST_CREATED',
  'REQUEST_UPDATED',
  'STATUS_CHANGED',
  'NOTE_ADDED',
  'DOCUMENT_UPLOADED',
  'DOCUMENT_VERIFIED',
  'DOCUMENT_REJECTED',
  'DOCUMENT_REQUESTED',
  'LIMIT_EXCEEDED',
  'LIMIT_UPDATED',
  'APPROVED',
  'REJECTED',
  'COMPLETED',
  'CANCELLED',
  'NOTIFICATION_SENT',
]);

export const checkNotificationChannelEnum = pgEnum('check_notification_channel', [
  'IN_APP',
  'EMAIL',
  'SMS',
]);

// ─── Limits (one row per customer) ───────────────────────────────────────────

export const checkDiscountingLimits = pgTable('check_discounting_limits', {
  id:            text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId:        text('user_id').notNull().references(() => user.id).unique(),
  maxLimit:      numeric('max_limit', { precision: 15, scale: 2 }).notNull().default('0'),
  currency:      text('currency').notNull().default('ILS'),
  isBlocked:     boolean('is_blocked').notNull().default(false),
  blockedReason: text('blocked_reason'),
  updatedBy:     text('updated_by').references(() => user.id),
  createdAt:     timestamp('created_at').notNull().defaultNow(),
  updatedAt:     timestamp('updated_at').notNull().defaultNow(),
});

// ─── Requests ─────────────────────────────────────────────────────────────────

export const checkDiscountingRequests = pgTable('check_discounting_requests', {
  id:              text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  requestNumber:   text('request_number').notNull().unique(),
  userId:          text('user_id').notNull().references(() => user.id),
  status:          checkDiscountingStatusEnum('status').notNull().default('PENDING'),

  // Check details
  checkAmount:     numeric('check_amount', { precision: 15, scale: 2 }).notNull(),
  currency:        text('currency').notNull().default('ILS'),
  checkDate:       text('check_date').notNull(),        // ISO date string YYYY-MM-DD
  checkNumber:     text('check_number').notNull(),
  checkType:       checkTypeEnum('check_type').notNull(),
  issuerName:      text('issuer_name').notNull(),
  bankName:        text('bank_name').notNull(),
  additionalNotes: text('additional_notes'),

  // Limit snapshot at submission time
  limitAtSubmission: numeric('limit_at_submission', { precision: 15, scale: 2 }),
  usedAtSubmission:  numeric('used_at_submission',  { precision: 15, scale: 2 }),

  createdAt:       timestamp('created_at').notNull().defaultNow(),
  updatedAt:       timestamp('updated_at').notNull().defaultNow(),
  resolvedAt:      timestamp('resolved_at'),
});

// ─── Documents ────────────────────────────────────────────────────────────────

export const checkDiscountingDocuments = pgTable('check_discounting_documents', {
  id:              text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  requestId:       text('request_id').notNull()
                     .references(() => checkDiscountingRequests.id, { onDelete: 'cascade' }),
  userId:          text('user_id').notNull().references(() => user.id),
  documentType:    checkDocumentTypeEnum('document_type').notNull().default('OTHER'),
  status:          checkDocumentStatusEnum('status').notNull().default('UPLOADED'),
  storageKey:      text('storage_key').notNull(),
  fileName:        text('file_name').notNull(),
  mimeType:        text('mime_type').notNull(),
  sizeBytes:       integer('size_bytes').notNull(),
  rejectionReason: text('rejection_reason'),
  verifiedBy:      text('verified_by').references(() => user.id),
  uploadedAt:      timestamp('uploaded_at').notNull().defaultNow(),
  verifiedAt:      timestamp('verified_at'),
});

// ─── Notes / Tasks ────────────────────────────────────────────────────────────

export const checkDiscountingNotes = pgTable('check_discounting_notes', {
  id:          text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  requestId:   text('request_id').notNull()
                 .references(() => checkDiscountingRequests.id, { onDelete: 'cascade' }),
  authorId:    text('author_id').notNull().references(() => user.id),
  content:     text('content').notNull(),
  visibility:  checkNoteVisibilityEnum('visibility').notNull().default('INTERNAL'),
  isTask:      boolean('is_task').notNull().default(false),
  taskDueDate: text('task_due_date'),
  taskDone:    boolean('task_done').notNull().default(false),
  taskDoneAt:  timestamp('task_done_at'),
  taskDoneBy:  text('task_done_by').references(() => user.id),
  createdAt:   timestamp('created_at').notNull().defaultNow(),
});

// ─── Audit Log ────────────────────────────────────────────────────────────────

export const checkDiscountingAuditLogs = pgTable('check_discounting_audit_logs', {
  id:        text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  requestId: text('request_id').references(() => checkDiscountingRequests.id),
  actorId:   text('actor_id').references(() => user.id),
  event:     checkAuditEventEnum('event').notNull(),
  metadata:  jsonb('metadata'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// ─── In-App Notifications ────────────────────────────────────────────────────

export const checkDiscountingNotifications = pgTable('check_discounting_notifications', {
  id:        text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  requestId: text('request_id').references(() => checkDiscountingRequests.id),
  userId:    text('user_id').notNull().references(() => user.id),
  channel:   checkNotificationChannelEnum('channel').notNull().default('IN_APP'),
  subject:   text('subject').notNull(),
  body:      text('body').notNull(),
  isRead:    boolean('is_read').notNull().default(false),
  readAt:    timestamp('read_at'),
  sentAt:    timestamp('sent_at').notNull().defaultNow(),
});

// ─── TS types ────────────────────────────────────────────────────────────────

export type CheckDiscountingLimit    = typeof checkDiscountingLimits.$inferSelect;
export type NewCheckDiscountingLimit = typeof checkDiscountingLimits.$inferInsert;

export type CheckDiscountingRequest    = typeof checkDiscountingRequests.$inferSelect;
export type NewCheckDiscountingRequest = typeof checkDiscountingRequests.$inferInsert;

export type CheckDiscountingDocument    = typeof checkDiscountingDocuments.$inferSelect;
export type NewCheckDiscountingDocument = typeof checkDiscountingDocuments.$inferInsert;

export type CheckDiscountingNote    = typeof checkDiscountingNotes.$inferSelect;
export type NewCheckDiscountingNote = typeof checkDiscountingNotes.$inferInsert;

export type CheckDiscountingAuditLog    = typeof checkDiscountingAuditLogs.$inferSelect;
export type CheckDiscountingNotification = typeof checkDiscountingNotifications.$inferSelect;
