import { z } from 'zod';
export declare const applicationStatusSchema: z.ZodEnum<{
    DRAFT: "DRAFT";
    SUBMITTED: "SUBMITTED";
    IN_REVIEW: "IN_REVIEW";
    APPROVED: "APPROVED";
    REJECTED: "REJECTED";
    CANCELLED: "CANCELLED";
}>;
export type ApplicationStatus = z.infer<typeof applicationStatusSchema>;
export declare const loanApplicationSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    userName: z.ZodOptional<z.ZodString>;
    userEmail: z.ZodOptional<z.ZodString>;
    productId: z.ZodString;
    termId: z.ZodString;
    term: z.ZodString;
    product: z.ZodString;
    requestedAmount: z.ZodString;
    declaredIncome: z.ZodNullable<z.ZodString>;
    declaredExpenses: z.ZodNullable<z.ZodString>;
    purpose: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        DRAFT: "DRAFT";
        SUBMITTED: "SUBMITTED";
        IN_REVIEW: "IN_REVIEW";
        APPROVED: "APPROVED";
        REJECTED: "REJECTED";
        CANCELLED: "CANCELLED";
    }>;
    submittedAt: z.ZodNullable<z.ZodDate>;
    decidedAt: z.ZodNullable<z.ZodDate>;
    createdAt: z.ZodDate;
}, z.core.$strip>;
export type LoanApplication = z.infer<typeof loanApplicationSchema>;
export declare const createLoanApplicationSchema: z.ZodObject<{
    productId: z.ZodString;
    termId: z.ZodString;
    requestedAmount: z.ZodNumber;
    declaredIncome: z.ZodOptional<z.ZodNumber>;
    declaredExpenses: z.ZodOptional<z.ZodNumber>;
    purpose: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateLoanApplication = z.infer<typeof createLoanApplicationSchema>;
export declare const updateLoanApplicationSchema: z.ZodObject<{
    productId: z.ZodOptional<z.ZodString>;
    termId: z.ZodOptional<z.ZodString>;
    requestedAmount: z.ZodOptional<z.ZodNumber>;
    declaredIncome: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    declaredExpenses: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    purpose: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type UpdateLoanApplication = z.infer<typeof updateLoanApplicationSchema>;
export declare const updateLoanApplicationStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        DRAFT: "DRAFT";
        SUBMITTED: "SUBMITTED";
        IN_REVIEW: "IN_REVIEW";
        APPROVED: "APPROVED";
        REJECTED: "REJECTED";
        CANCELLED: "CANCELLED";
    }>;
}, z.core.$strip>;
export type UpdateLoanApplicationStatus = z.infer<typeof updateLoanApplicationStatusSchema>;
export declare const createNoteSchema: z.ZodObject<{
    content: z.ZodString;
}, z.core.$strip>;
export type CreateNote = z.infer<typeof createNoteSchema>;
export declare const loanApplicationParamsSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export type LoanApplicationParams = z.infer<typeof loanApplicationParamsSchema>;
//# sourceMappingURL=loan-applications.types.d.ts.map