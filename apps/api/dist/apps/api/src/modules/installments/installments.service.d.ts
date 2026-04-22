import { InstallmentsRepository } from './installments.repository';
import { UserLoansRepository } from '../user-loans/user-loans.repository';
export declare class InstallmentsService {
    private readonly repo;
    private readonly loansRepo;
    constructor(repo?: InstallmentsRepository, loansRepo?: UserLoansRepository);
    /** Officer view — any loan's installment schedule */
    getByLoan(loanId: string): Promise<{
        id: string;
        loanId: string;
        installmentNumber: number;
        dueDate: Date;
        principalDue: string;
        interestDue: string;
        feesDue: string;
        totalDue: string;
        principalPaid: string;
        interestPaid: string;
        feesPaid: string;
        totalPaid: string;
        status: "UPCOMING" | "DUE" | "PARTIAL" | "PAID" | "LATE" | "WAIVED";
        paidAt: Date | null;
        createdAt: Date;
    }[]>;
    /** Borrower view — only installments for a loan that belongs to the user */
    getByLoanForUser(loanId: string, userId: string): Promise<{
        id: string;
        loanId: string;
        installmentNumber: number;
        dueDate: Date;
        principalDue: string;
        interestDue: string;
        feesDue: string;
        totalDue: string;
        principalPaid: string;
        interestPaid: string;
        feesPaid: string;
        totalPaid: string;
        status: "UPCOMING" | "DUE" | "PARTIAL" | "PAID" | "LATE" | "WAIVED";
        paidAt: Date | null;
        createdAt: Date;
    }[]>;
}
//# sourceMappingURL=installments.service.d.ts.map