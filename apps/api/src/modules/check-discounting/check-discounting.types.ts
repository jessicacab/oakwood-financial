import { z } from 'zod';

// ─── Create request ───────────────────────────────────────────────────────────

export const createCheckRequestSchema = z.object({
  checkAmount:     z.number().positive('Check amount must be positive'),
  checkDate:       z.string().min(1, 'Check date is required'),
  checkNumber:     z.string().min(1, 'Check number is required'),
  checkType:       z.enum(['PERSONAL', 'BUSINESS']),
  issuerName:      z.string().min(1, 'Issuer name is required'),
  bankName:        z.string().min(1, 'Bank name is required'),
  currency:        z.string().length(3).default('ILS'),
  additionalNotes: z.string().optional(),
});

export type CreateCheckRequest = z.infer<typeof createCheckRequestSchema>;

// ─── Update status ────────────────────────────────────────────────────────────

export const updateCheckStatusSchema = z.object({
  status: z.enum([
    'IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER',
    'LIMIT_EXCEEDED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED',
  ]),
  reason: z.string().optional(),
});

export type UpdateCheckStatus = z.infer<typeof updateCheckStatusSchema>;

// ─── Add note ─────────────────────────────────────────────────────────────────

export const addCheckNoteSchema = z.object({
  content:     z.string().min(1, 'Note content is required'),
  visibility:  z.enum(['INTERNAL', 'CUSTOMER']).default('INTERNAL'),
  isTask:      z.boolean().default(false),
  taskDueDate: z.string().optional(),
});

export type AddCheckNote = z.infer<typeof addCheckNoteSchema>;

// ─── Set limit ────────────────────────────────────────────────────────────────

export const setCheckLimitSchema = z.object({
  maxLimit:      z.number().min(0, 'Limit must be 0 or greater'),
  currency:      z.string().length(3).default('ILS'),
  isBlocked:     z.boolean().optional(),
  blockedReason: z.string().optional(),
});

export type SetCheckLimit = z.infer<typeof setCheckLimitSchema>;

// ─── Admin list filters ───────────────────────────────────────────────────────

export const adminCheckListFiltersSchema = z.object({
  search:           z.string().optional(),
  status:           z.string().optional(),
  limitExceeded:    z.coerce.boolean().optional(),
  userId:           z.string().optional(),
  page:             z.coerce.number().default(1),
  pageSize:         z.coerce.number().default(20),
});

export type AdminCheckListFilters = z.infer<typeof adminCheckListFiltersSchema>;

// ─── Params ───────────────────────────────────────────────────────────────────

export const checkRequestParamsSchema = z.object({
  id: z.string().min(1, 'Request ID is required'),
});

export const checkNoteParamsSchema = z.object({
  id:     z.string().min(1),
  noteId: z.string().min(1),
});

export const checkDocumentParamsSchema = z.object({
  id:    z.string().min(1),
  docId: z.string().min(1),
});

export const userIdParamsSchema = z.object({
  userId: z.string().min(1),
});

export const updateDocumentStatusSchema = z.object({
  status:          z.enum(['VERIFIED', 'REJECTED']),
  rejectionReason: z.string().optional(),
});
