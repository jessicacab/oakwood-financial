import type { CreateLoanApplication, UpdateLoanApplication, ApplicationStatus } from '../../types/loan-applications.types';
export declare class LoanApplicationsRepository {
    findAll(): Promise<{
        id: string;
        applicationNumber: string | null;
        userId: string;
        productId: string;
        termId: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
        createdAt: Date;
        userName: string;
        userEmail: string;
    }[]>;
    findByUser(userId: string): Promise<{
        id: string;
        applicationNumber: string | null;
        userId: string;
        productId: string;
        termId: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
        createdAt: Date;
    }[]>;
    findById(id: string): Promise<{
        id: string;
        userId: string | null;
        applicationNumber: string | null;
        productId: string;
        termId: string;
        term: number;
        product: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
        createdAt: Date;
        userName: string;
        userEmail: string;
    }>;
    create(userId: string, data: CreateLoanApplication): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        productId: string;
        applicationNumber: string | null;
        termId: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
    }>;
    update(id: string, data: UpdateLoanApplication): Promise<{
        id: string;
        applicationNumber: string | null;
        userId: string;
        productId: string;
        termId: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
        createdAt: Date;
    }>;
    updateStatus(id: string, status: ApplicationStatus): Promise<{
        id: string;
        applicationNumber: string | null;
        userId: string;
        productId: string;
        termId: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
        createdAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        productId: string;
        applicationNumber: string | null;
        termId: string;
        requestedAmount: string;
        declaredIncome: string | null;
        declaredExpenses: string | null;
        purpose: string | null;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        decidedAt: Date | null;
    }>;
    findNotes(applicationId: string): Promise<{
        id: string;
        applicationId: string;
        authorId: string;
        content: string;
        createdAt: Date;
        author: {
            name: string;
            email: string;
        };
    }[]>;
    addNote(applicationId: string, authorId: string, content: string): Promise<{
        content: string;
        id: string;
        createdAt: Date;
        applicationId: string;
        authorId: string;
    }>;
}
//# sourceMappingURL=loan-applications.repository.d.ts.map