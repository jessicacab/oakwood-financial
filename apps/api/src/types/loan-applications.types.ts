import { z } from 'zod';

// ─── Status Enum ─────────────────────────────────────────────────────────────

export const applicationStatusSchema = z.enum([
  'DRAFT',
  'SUBMITTED',
  'IN_REVIEW',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
]);

export type ApplicationStatus = z.infer<typeof applicationStatusSchema>;

// ─── Base Schema ─────────────────────────────────────────────────────────────

export const loanApplicationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  userName: z.string().optional(),
  userEmail: z.string().optional(),
  productId: z.string(),
  termId: z.string(),
  term: z.string(),
  product: z.string(),
  requestedAmount: z.string(),
  declaredIncome: z.string().nullable(),
  declaredExpenses: z.string().nullable(),
  purpose: z.string().nullable(),
  status: applicationStatusSchema,
  submittedAt: z.date().nullable(),
  decidedAt: z.date().nullable(),
  createdAt: z.date(),
});

export type LoanApplication = z.infer<typeof loanApplicationSchema>;

// ─── Create (Borrower submits) ───────────────────────────────────────────────

export const createLoanApplicationSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  termId: z.string().min(1, 'Term is required'),
  requestedAmount: z.number().positive('Amount must be positive'),
  declaredIncome: z.number().positive().optional(),
  declaredExpenses: z.number().min(0).optional(),
  purpose: z.string().min(1).optional(),
});

export type CreateLoanApplication = z.infer<typeof createLoanApplicationSchema>;

// ─── Update (borrower edits a DRAFT) ─────────────────────────────────────────

export const updateLoanApplicationSchema = createLoanApplicationSchema.partial().extend({
  notes: z.string().optional(),
});

export type UpdateLoanApplication = z.infer<typeof updateLoanApplicationSchema>;

// ─── Status Transition (officer action) ──────────────────────────────────────

export const updateLoanApplicationStatusSchema = z.object({
  status: applicationStatusSchema,
});

export type UpdateLoanApplicationStatus = z.infer<typeof updateLoanApplicationStatusSchema>;

// ─── Notes ──────────────────────────────────────────────────────────────────

export const noteVisibilitySchema = z.enum(['INTERNAL', 'CUSTOMER']);
export type NoteVisibility = z.infer<typeof noteVisibilitySchema>;

export const createNoteSchema = z.object({
  content: z.string().min(1, 'Note content cannot be empty'),
  visibility: noteVisibilitySchema.default('INTERNAL'),
});

export type CreateNote = z.infer<typeof createNoteSchema>;

// ─── Params ──────────────────────────────────────────────────────────────────

export const loanApplicationParamsSchema = z.object({
  id: z.string().min(1, 'Invalid application id'),
});

export type LoanApplicationParams = z.infer<typeof loanApplicationParamsSchema>;
