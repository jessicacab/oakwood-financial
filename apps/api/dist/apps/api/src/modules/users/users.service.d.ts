import { UsersRepository } from './users.repository';
import { LoanApplicationsRepository } from '../loan-applications/loan-applications.repository';
export declare class UsersService {
    private readonly repo;
    private readonly appsRepo;
    constructor(repo?: UsersRepository, appsRepo?: LoanApplicationsRepository);
    getAll(): Promise<{
        id: string;
        name: string;
        email: string;
        emailVerified: boolean;
        image: string | null;
        firstName: string;
        lastName: string;
        idNumber: string | null;
        phoneNumber: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getById(id: string): Promise<{
        comments: {
            id: string;
            applicationId: string;
            authorId: string;
            content: string;
            createdAt: Date;
            author: {
                name: string;
                email: string;
            };
        }[];
        id: string;
        name: string;
        email: string;
        emailVerified: boolean;
        image: string | null;
        firstName: string;
        lastName: string;
        idNumber: string | null;
        phoneNumber: string | null;
        createdAt: Date;
        updatedAt: Date;
        banned: boolean | null;
        banReason: string | null;
        banExpires: Date | null;
    }>;
    getApplicationsByUser(userId: string): Promise<{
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
}
//# sourceMappingURL=users.service.d.ts.map