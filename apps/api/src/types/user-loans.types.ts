import { z } from 'zod';

// ─── Status Enum ─────────────────────────────────────────────────────────────

export const loanStatusSchema = z.enum([
  'PENDING_DISBURSE',
  'DISBURSED',
  'ACTIVE',
  'DELINQUENT',
  'CLOSED',
  'DEFAULTED',
]);

export type LoanStatus = z.infer<typeof loanStatusSchema>;

// ─── Base ─────────────────────────────────────────────────────────────────────

export const userLoanSchema = z.object({
  id: z.string(),
  userId: z.string(),
  applicationId: z.string(),
  productId: z.string(),
  principalAmount: z.string(),
  currency: z.string(),
  termMonths: z.number().int(),
  interestRate: z.string(),
  apr: z.string().nullable(),
  originationFee: z.string(),
  status: loanStatusSchema,
  startDate: z.date().nullable(),
  disbursedAt: z.date().nullable(),
  closedAt: z.date().nullable(),
  outstandingPrincipal: z.string(),
  outstandingInterest: z.string(),
  outstandingFees: z.string(),
  nextDueDate: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserLoan = z.infer<typeof userLoanSchema>;

// ─── Create (officer disburses a loan from an approved application) ───────────

export const createUserLoanSchema = z.object({
  applicationId: z.string().min(1, 'Application ID is required'),
  principalAmount: z.number().positive('Principal must be positive'),
  currency: z.string().length(3).default('USD'),
  termMonths: z.number().int().min(1),
  interestRate: z.number().min(0).max(1),
  apr: z.number().min(0).max(1).optional(),
  originationFee: z.number().min(0).max(1),
  startDate: z.string().datetime().optional(),
});

export type CreateUserLoan = z.infer<typeof createUserLoanSchema>;

// ─── Status transition ────────────────────────────────────────────────────────

export const updateUserLoanStatusSchema = z.object({
  status: loanStatusSchema,
});

export type UpdateUserLoanStatus = z.infer<typeof updateUserLoanStatusSchema>;

// ─── Balance adjustment (used by payment processing) ─────────────────────────

export const adjustBalancesSchema = z.object({
  outstandingPrincipal: z.number().min(0).optional(),
  outstandingInterest: z.number().min(0).optional(),
  outstandingFees: z.number().min(0).optional(),
  nextDueDate: z.string().datetime().nullable().optional(),
});

export type AdjustBalances = z.infer<typeof adjustBalancesSchema>;

// ─── Params ──────────────────────────────────────────────────────────────────

export const userLoanParamsSchema = z.object({
  id: z.string().min(1, 'Invalid loan id'),
});

export type UserLoanParams = z.infer<typeof userLoanParamsSchema>;
