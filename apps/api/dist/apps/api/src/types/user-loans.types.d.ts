import { z } from 'zod';
export declare const loanStatusSchema: z.ZodEnum<{
    PENDING_DISBURSE: "PENDING_DISBURSE";
    DISBURSED: "DISBURSED";
    ACTIVE: "ACTIVE";
    DELINQUENT: "DELINQUENT";
    CLOSED: "CLOSED";
    DEFAULTED: "DEFAULTED";
}>;
export type LoanStatus = z.infer<typeof loanStatusSchema>;
export declare const userLoanSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    applicationId: z.ZodString;
    productId: z.ZodString;
    principalAmount: z.ZodString;
    currency: z.ZodString;
    termMonths: z.ZodNumber;
    interestRate: z.ZodString;
    apr: z.ZodNullable<z.ZodString>;
    originationFee: z.ZodString;
    status: z.ZodEnum<{
        PENDING_DISBURSE: "PENDING_DISBURSE";
        DISBURSED: "DISBURSED";
        ACTIVE: "ACTIVE";
        DELINQUENT: "DELINQUENT";
        CLOSED: "CLOSED";
        DEFAULTED: "DEFAULTED";
    }>;
    startDate: z.ZodNullable<z.ZodDate>;
    disbursedAt: z.ZodNullable<z.ZodDate>;
    closedAt: z.ZodNullable<z.ZodDate>;
    outstandingPrincipal: z.ZodString;
    outstandingInterest: z.ZodString;
    outstandingFees: z.ZodString;
    nextDueDate: z.ZodNullable<z.ZodDate>;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
}, z.core.$strip>;
export type UserLoan = z.infer<typeof userLoanSchema>;
export declare const createUserLoanSchema: z.ZodObject<{
    applicationId: z.ZodString;
    principalAmount: z.ZodNumber;
    currency: z.ZodDefault<z.ZodString>;
    termMonths: z.ZodNumber;
    interestRate: z.ZodNumber;
    apr: z.ZodOptional<z.ZodNumber>;
    originationFee: z.ZodNumber;
    startDate: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateUserLoan = z.infer<typeof createUserLoanSchema>;
export declare const updateUserLoanStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        PENDING_DISBURSE: "PENDING_DISBURSE";
        DISBURSED: "DISBURSED";
        ACTIVE: "ACTIVE";
        DELINQUENT: "DELINQUENT";
        CLOSED: "CLOSED";
        DEFAULTED: "DEFAULTED";
    }>;
}, z.core.$strip>;
export type UpdateUserLoanStatus = z.infer<typeof updateUserLoanStatusSchema>;
export declare const adjustBalancesSchema: z.ZodObject<{
    outstandingPrincipal: z.ZodOptional<z.ZodNumber>;
    outstandingInterest: z.ZodOptional<z.ZodNumber>;
    outstandingFees: z.ZodOptional<z.ZodNumber>;
    nextDueDate: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
export type AdjustBalances = z.infer<typeof adjustBalancesSchema>;
export declare const userLoanParamsSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export type UserLoanParams = z.infer<typeof userLoanParamsSchema>;
//# sourceMappingURL=user-loans.types.d.ts.map