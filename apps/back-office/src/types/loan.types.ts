import { z } from 'zod';

export const LoanStatusSchema = z.enum(['active', 'paid', 'defaulted', 'closed']);

export const LoanSchema = z.object({
  id: z.string(),
  applicationId: z.string(),
  userId: z.string(),
  loanProductId: z.string(),
  principal: z.number().positive(),
  interestRate: z.number().min(0),
  termMonths: z.number().int().positive(),
  status: LoanStatusSchema,
  disbursedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateLoanSchema = z.object({
  applicationId: z.string(),
  principal: z.number().positive(),
  interestRate: z.number().min(0),
  termMonths: z.number().int().positive(),
});

export const UpdateLoanSchema = z.object({
  id: z.string(),
  status: LoanStatusSchema.optional(),
});

export type LoanStatus = z.infer<typeof LoanStatusSchema>;
export type Loan = z.infer<typeof LoanSchema>;
export type CreateLoanPayload = z.infer<typeof CreateLoanSchema>;
export type UpdateLoanPayload = z.infer<typeof UpdateLoanSchema>;
