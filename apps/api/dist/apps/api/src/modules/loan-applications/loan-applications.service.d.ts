import { LoanApplicationsRepository } from './loan-applications.repository';
import { LoanDocumentsRepository } from '../loan-documents/loan-documents.repository';
import { LoanProductsRepository } from '../loan-products/loan-products.repository';
import type { CreateLoanApplication, UpdateLoanApplication, ApplicationStatus, CreateNote } from '../../types/loan-applications.types';
import type { DocumentType } from '../../types/loan-documents.types';
export interface FileUploadInput {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    documentType: DocumentType;
}
export declare class LoanApplicationsService {
    private readonly repo;
    private readonly docsRepo;
    private readonly productsRepo;
    constructor(repo?: LoanApplicationsRepository, docsRepo?: LoanDocumentsRepository, productsRepo?: LoanProductsRepository);
    /** All applications – for admin/officer view */
    getAll(): Promise<{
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
    /** Applications belonging to a specific borrower */
    getByUser(userId: string): Promise<{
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
    getById(id: string): Promise<{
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
    /** Borrower creates a new application + optionally uploads documents */
    create(userId: string, data: CreateLoanApplication, files?: FileUploadInput[]): Promise<{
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
    /** Borrower edits a DRAFT application */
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
    /** Officer transitions the status */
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
    /** Only DRAFT applications can be deleted */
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
    /** Get all notes for an application */
    getNotes(applicationId: string): Promise<{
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
    /** Add a note to an application */
    addNote(applicationId: string, authorId: string, data: CreateNote): Promise<{
        content: string;
        id: string;
        createdAt: Date;
        applicationId: string;
        authorId: string;
    }>;
}
//# sourceMappingURL=loan-applications.service.d.ts.map