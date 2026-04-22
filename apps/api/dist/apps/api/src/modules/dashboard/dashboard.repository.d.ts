export declare class DashboardRepository {
    getStats(): Promise<{
        totalUsers: number;
        activeApplications: number;
        pendingReview: number;
        approvedThisMonth: number;
        rejectedThisMonth: number;
        totalLoanVolume: number;
    }>;
    getRecentApplications(limit?: number): Promise<{
        id: string;
        applicationNumber: string | null;
        userId: string;
        userName: string;
        userEmail: string;
        userIdNumber: string | null;
        productName: string;
        requestedAmount: string;
        status: "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
        submittedAt: Date | null;
        createdAt: Date;
    }[]>;
    getRecentUsers(limit?: number): Promise<{
        id: string;
        idNumber: string | null;
        firstName: string;
        lastName: string;
        email: string;
        phoneNumber: string | null;
        createdAt: Date;
        emailVerified: boolean;
    }[]>;
}
//# sourceMappingURL=dashboard.repository.d.ts.map