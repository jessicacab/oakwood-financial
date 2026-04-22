import { z } from 'zod';

// ─── Term ────────────────────────────────────────────────────────

export const LoanProductTermSchema = z.object({
  id: z.string(),
  productId: z.string(),
  termMonths: z.number().int(),
  interestRate: z.string(), // stored as numeric string e.g. "0.3000" = 30%/yr
  isActive: z.boolean(),
  createdAt: z.string(),
});

export const CreateLoanProductTermSchema = z.object({
  termMonths: z.number().int().min(1),
  interestRate: z.number().min(0).max(1), // annual decimal e.g. 0.12 = 12%/yr
  isActive: z.boolean().default(true),
});

export const UpdateLoanProductTermSchema = CreateLoanProductTermSchema.partial();

export type LoanProductTerm = z.infer<typeof LoanProductTermSchema>;
export type CreateLoanProductTermPayload = z.infer<typeof CreateLoanProductTermSchema>;
export type UpdateLoanProductTermPayload = z.infer<typeof UpdateLoanProductTermSchema> & { termId: string };

// ─── Product ────────────────────────────────────────────────────────

export const LoanProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  currency: z.string(),
  minAmount: z.string(),
  maxAmount: z.string(),
  originationFee: z.string(),
  lateFeeFixed: z.string(),
  lateFeeDailyRate: z.string(),
  gracePeriodDays: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
  terms: z.array(LoanProductTermSchema).default([]),
});

export const CreateLoanProductSchema = z.object({
  name: z.string().min(1),
  currency: z.string().length(3).default('USD'),
  minAmount: z.number().positive(),
  maxAmount: z.number().positive(),
  originationFee: z.number().min(0).max(1).default(0),
  lateFeeFixed: z.number().min(0).default(0),
  lateFeeDailyRate: z.number().min(0).max(1).default(0),
  gracePeriodDays: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const UpdateLoanProductSchema = CreateLoanProductSchema.partial().extend({
  id: z.string(),
});

export type LoanProduct = z.infer<typeof LoanProductSchema>;
export type CreateLoanProductPayload = z.infer<typeof CreateLoanProductSchema>;
export type UpdateLoanProductPayload = z.infer<typeof UpdateLoanProductSchema>;

// ─── Product Form ────────────────────────────────────────────────────────────
// Standalone schema — all fields required (defaults live in the form's
// DEFAULT_VALUES, not here). Output shape matches CreateLoanProductPayload.

export const ProductFormSchema = z
  .object({
    name: z.string().min(1, 'Name is required'),
    currency: z.string().length(3, 'Must be a 3-letter currency code'),
    minAmount: z.number().positive('Must be > 0'),
    maxAmount: z.number().positive('Must be > 0'),
    originationFee: z.number().min(0, 'Min 0').max(1, 'Max 1 (100%)'),
    lateFeeFixed: z.number().min(0, 'Min 0'),
    lateFeeDailyRate: z.number().min(0, 'Min 0').max(1, 'Max 1 (100%)'),
    gracePeriodDays: z.number().int().min(0, 'Min 0'),
    isActive: z.boolean(),
  })
  .refine((d) => d.maxAmount > d.minAmount, {
    message: 'Max amount must be greater than min amount',
    path: ['maxAmount'],
  });

export type ProductFormValues = z.infer<typeof ProductFormSchema>;
