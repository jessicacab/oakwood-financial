import { z } from 'zod';

export const LoanApplicationStatusSchema = z.enum([
  'DRAFT',
  'SUBMITTED',
  'IN_REVIEW',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
]);

export const LoanApplicationSchema = z.object({
  id: z.string(),
  applicationNumber: z.string().nullable().optional(),
  userId: z.string(),
  userName: z.string().optional(),
  userEmail: z.string().optional(),
  productId: z.string(),
  termId: z.string(),
  term: z.string(),
  product: z.string(),
  requestedAmount: z.string(),
  declaredIncome: z.string().nullable().optional(),
  declaredExpenses: z.string().nullable().optional(),
  purpose: z.string().nullable().optional(),
  status: LoanApplicationStatusSchema,
  submittedAt: z.string().nullable().optional(),
  decidedAt: z.string().nullable().optional(),
  createdAt: z.string(),
});

export const ApplicationNoteSchema = z.object({
  id: z.string(),
  applicationId: z.string(),
  authorId: z.string(),
  content: z.string(),
  visibility: z.enum(['INTERNAL', 'CUSTOMER']).default('INTERNAL'),
  createdAt: z.string(),
  author: z.object({ name: z.string(), email: z.string() }).optional(),
});

export const CreateLoanApplicationSchema = z.object({
  productId: z.string().min(1),
  termId: z.string().min(1),
  requestedAmount: z.number().positive(),
  declaredIncome: z.number().positive().optional(),
  declaredExpenses: z.number().min(0).optional(),
  purpose: z.string().optional(),
});

export const UpdateLoanApplicationSchema = z.object({
  id: z.string(),
  productId: z.string().optional(),
  termId: z.string().optional(),
  requestedAmount: z.number().positive().optional(),
  declaredIncome: z.number().positive().optional(),
  declaredExpenses: z.number().min(0).optional(),
  purpose: z.string().optional(),
});

export const UpdateLoanApplicationStatusSchema = z.object({
  id: z.string(),
  status: LoanApplicationStatusSchema,
});

export type LoanApplicationStatus = z.infer<typeof LoanApplicationStatusSchema>;
export type LoanApplication = z.infer<typeof LoanApplicationSchema>;
export type ApplicationNote = z.infer<typeof ApplicationNoteSchema>;
export type CreateLoanApplicationPayload = z.infer<typeof CreateLoanApplicationSchema>;
export type UpdateLoanApplicationPayload = z.infer<typeof UpdateLoanApplicationSchema>;
export type UpdateLoanApplicationStatusPayload = z.infer<typeof UpdateLoanApplicationStatusSchema>;

