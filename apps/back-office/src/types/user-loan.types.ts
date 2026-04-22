import { z } from 'zod';

export const LoanStatusSchema = z.enum([
  'PENDING_DISBURSE',
  'DISBURSED',
  'ACTIVE',
  'DELINQUENT',
  'CLOSED',
  'DEFAULTED',
]);

export const InstallmentStatusSchema = z.enum([
  'UPCOMING',
  'DUE',
  'PARTIAL',
  'PAID',
  'LATE',
  'WAIVED',
]);

export const UserLoanSchema = z.object({
  id: z.string(),
  userId: z.string(),
  loanNumber: z.string().nullable().optional(),
  applicationNumber: z.string().nullable().optional(),
  userIdNumber: z.string().nullable().optional(),
  userName: z.string().nullable().optional(),
  userEmail: z.string().nullable().optional(),
  userFirstName: z.string().nullable().optional(),
  userLastName: z.string().nullable().optional(),
  userPhone: z.string().nullable().optional(),
  applicationId: z.string(),
  productId: z.string(),
  principalAmount: z.string(),
  currency: z.string(),
  termMonths: z.number().int(),
  interestRate: z.string(),
  apr: z.string().nullable().optional(),
  originationFee: z.string(),
  status: LoanStatusSchema,
  startDate: z.string().nullable().optional(),
  disbursedAt: z.string().nullable().optional(),
  closedAt: z.string().nullable().optional(),
  outstandingPrincipal: z.string(),
  outstandingInterest: z.string(),
  outstandingFees: z.string(),
  nextDueDate: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const LoanInstallmentSchema = z.object({
  id: z.string(),
  loanId: z.string(),
  installmentNumber: z.number().int(),
  dueDate: z.string(),
  principalDue: z.string(),
  interestDue: z.string(),
  feesDue: z.string(),
  totalDue: z.string(),
  principalPaid: z.string(),
  interestPaid: z.string(),
  feesPaid: z.string(),
  totalPaid: z.string(),
  status: InstallmentStatusSchema,
  paidAt: z.string().nullable().optional(),
  createdAt: z.string(),
});

export const UpdateUserLoanStatusSchema = z.object({
  id: z.string(),
  status: LoanStatusSchema,
});

export type LoanStatus = z.infer<typeof LoanStatusSchema>;
export type InstallmentStatus = z.infer<typeof InstallmentStatusSchema>;
export type UserLoan = z.infer<typeof UserLoanSchema>;
export type LoanInstallment = z.infer<typeof LoanInstallmentSchema>;
export type UpdateUserLoanStatusPayload = z.infer<typeof UpdateUserLoanStatusSchema>;
