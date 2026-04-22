import { z } from 'zod';

export const PaymentMethodSchema = z.enum(['cash', 'bank_transfer', 'mobile_money']);
export const PaymentStatusSchema = z.enum(['pending', 'completed', 'failed']);

export const PaymentSchema = z.object({
  id: z.string(),
  loanId: z.string(),
  amount: z.number().positive(),
  method: PaymentMethodSchema,
  status: PaymentStatusSchema,
  referenceNumber: z.string().optional(),
  paidAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreatePaymentSchema = z.object({
  loanId: z.string(),
  amount: z.number().positive(),
  method: PaymentMethodSchema,
  referenceNumber: z.string().optional(),
});

export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;
export type Payment = z.infer<typeof PaymentSchema>;
export type CreatePaymentPayload = z.infer<typeof CreatePaymentSchema>;
