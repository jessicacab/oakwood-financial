export declare class InstallmentsRepository {
    findByLoanId(loanId: string): Promise<{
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
    findById(id: string): Promise<{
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
    }>;
}
//# sourceMappingURL=installments.repository.d.ts.map