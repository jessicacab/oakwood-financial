import { z } from 'zod';

export const InstallmentStatusSchema = z.enum(['pending', 'paid', 'overdue', 'waived']);

export const InstallmentSchema = z.object({
  id: z.string(),
  loanId: z.string(),
  dueDate: z.string(),
  amount: z.number().positive(),
  principal: z.number().nonnegative(),
  interest: z.number().nonnegative(),
  status: InstallmentStatusSchema,
  paidAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type InstallmentStatus = z.infer<typeof InstallmentStatusSchema>;
export type Installment = z.infer<typeof InstallmentSchema>;
