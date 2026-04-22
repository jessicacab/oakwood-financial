import { z } from 'zod';
export declare const loanProductTermSchema: z.ZodObject<{
    id: z.ZodString;
    productId: z.ZodString;
    termMonths: z.ZodNumber;
    interestRate: z.ZodString;
    isActive: z.ZodBoolean;
    createdAt: z.ZodDate;
}, z.core.$strip>;
export type LoanProductTerm = z.infer<typeof loanProductTermSchema>;
export declare const createLoanProductTermSchema: z.ZodObject<{
    termMonths: z.ZodNumber;
    interestRate: z.ZodNumber;
    isActive: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export type CreateLoanProductTerm = z.infer<typeof createLoanProductTermSchema>;
export declare const updateLoanProductTermSchema: z.ZodObject<{
    termMonths: z.ZodOptional<z.ZodNumber>;
    interestRate: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
}, z.core.$strip>;
export type UpdateLoanProductTerm = z.infer<typeof updateLoanProductTermSchema>;
export declare const loanProductSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    currency: z.ZodString;
    minAmount: z.ZodString;
    maxAmount: z.ZodString;
    originationFee: z.ZodString;
    lateFeeFixed: z.ZodString;
    lateFeeDailyRate: z.ZodString;
    gracePeriodDays: z.ZodNumber;
    isActive: z.ZodBoolean;
    createdAt: z.ZodDate;
    terms: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        productId: z.ZodString;
        termMonths: z.ZodNumber;
        interestRate: z.ZodString;
        isActive: z.ZodBoolean;
        createdAt: z.ZodDate;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type LoanProduct = z.infer<typeof loanProductSchema>;
export declare const loanProductOptionSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    currency: z.ZodString;
    minAmount: z.ZodString;
    maxAmount: z.ZodString;
    originationFee: z.ZodString;
    lateFeeFixed: z.ZodString;
    lateFeeDailyRate: z.ZodString;
    gracePeriodDays: z.ZodNumber;
    terms: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        productId: z.ZodString;
        termMonths: z.ZodNumber;
        interestRate: z.ZodString;
        isActive: z.ZodBoolean;
        createdAt: z.ZodDate;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type LoanProductOption = z.infer<typeof loanProductOptionSchema>;
export declare const createLoanProductSchema: z.ZodObject<{
    name: z.ZodString;
    currency: z.ZodDefault<z.ZodString>;
    minAmount: z.ZodNumber;
    maxAmount: z.ZodNumber;
    originationFee: z.ZodDefault<z.ZodNumber>;
    lateFeeFixed: z.ZodDefault<z.ZodNumber>;
    lateFeeDailyRate: z.ZodDefault<z.ZodNumber>;
    gracePeriodDays: z.ZodDefault<z.ZodNumber>;
    isActive: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export type CreateLoanProduct = z.infer<typeof createLoanProductSchema>;
export declare const updateLoanProductSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    currency: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    minAmount: z.ZodOptional<z.ZodNumber>;
    maxAmount: z.ZodOptional<z.ZodNumber>;
    originationFee: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    lateFeeFixed: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    lateFeeDailyRate: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    gracePeriodDays: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    isActive: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
}, z.core.$strip>;
export type UpdateLoanProduct = z.infer<typeof updateLoanProductSchema>;
export declare const loanProductParamsSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export type LoanProductParams = z.infer<typeof loanProductParamsSchema>;
export declare const loanProductTermParamsSchema: z.ZodObject<{
    id: z.ZodString;
    termId: z.ZodString;
}, z.core.$strip>;
export type LoanProductTermParams = z.infer<typeof loanProductTermParamsSchema>;
//# sourceMappingURL=loan-products.types.d.ts.map