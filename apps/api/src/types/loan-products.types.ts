import { z } from 'zod';

// ─── Term Schemas ─────────────────────────────────────────────────────────────

export const loanProductTermSchema = z.object({
  id: z.string(),
  productId: z.string(),
  termMonths: z.number().int(),
  interestRate: z.string(),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export type LoanProductTerm = z.infer<typeof loanProductTermSchema>;

export const createLoanProductTermSchema = z.object({
  termMonths: z.number().int().min(1, 'Term must be at least 1 month'),
  interestRate: z.number().min(0).max(1, 'Interest rate must be between 0 and 1 (e.g. 0.12 = 12% per year)'),
  isActive: z.boolean().default(true),
});

export type CreateLoanProductTerm = z.infer<typeof createLoanProductTermSchema>;

export const updateLoanProductTermSchema = createLoanProductTermSchema.partial();

export type UpdateLoanProductTerm = z.infer<typeof updateLoanProductTermSchema>;

// ─── Base Schema ─────────────────────────────────────────────────────────────

export const loanProductSchema = z.object({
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
  createdAt: z.date(),
  terms: z.array(loanProductTermSchema).optional(),
});

export type LoanProduct = z.infer<typeof loanProductSchema>;

// ─── Dropdown item (used in client select/dropdown) ──────────────────────────

export const loanProductOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  currency: z.string(),
  minAmount: z.string(),
  maxAmount: z.string(),
  originationFee: z.string(),
  lateFeeFixed: z.string(),
  lateFeeDailyRate: z.string(),
  gracePeriodDays: z.number().int(),
  terms: z.array(loanProductTermSchema),
});

export type LoanProductOption = z.infer<typeof loanProductOptionSchema>;

// ─── Create ──────────────────────────────────────────────────────────────────

// Base object without refinements so .partial() works for Update
const createLoanProductBaseSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  currency: z.string().length(3, 'Currency must be a 3-letter code').default('USD'),
  minAmount: z.number().positive(),
  maxAmount: z.number().positive(),
  originationFee: z.number().min(0).max(1).default(0),
  lateFeeFixed: z.number().min(0).default(0),
  lateFeeDailyRate: z.number().min(0).max(1).default(0),
  gracePeriodDays: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const createLoanProductSchema = createLoanProductBaseSchema
  .refine((d) => d.maxAmount > d.minAmount, {
    message: 'maxAmount must be greater than minAmount',
    path: ['maxAmount'],
  });

export type CreateLoanProduct = z.infer<typeof createLoanProductSchema>;

// ─── Update (all optional) ────────────────────────────────────────────────────

export const updateLoanProductSchema = createLoanProductBaseSchema.partial();

export type UpdateLoanProduct = z.infer<typeof updateLoanProductSchema>;

// ─── Params ──────────────────────────────────────────────────────────────────

export const loanProductParamsSchema = z.object({
  id: z.string().uuid('Invalid product id'),
});

export type LoanProductParams = z.infer<typeof loanProductParamsSchema>;

export const loanProductTermParamsSchema = z.object({
  id: z.string().uuid('Invalid product id'),
  termId: z.string().uuid('Invalid term id'),
});

export type LoanProductTermParams = z.infer<typeof loanProductTermParamsSchema>;
