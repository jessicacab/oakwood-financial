import { DashboardRepository } from './dashboard.repository';
export declare class DashboardService {
    private readonly repo;
    constructor(repo?: DashboardRepository);
    getDashboardData(): Promise<{
        stats: {
            totalUsers: number;
            activeApplications: number;
            pendingReview: number;
            approvedThisMonth: number;
            rejectedThisMonth: number;
            totalLoanVolume: number;
        };
        recentApplications: {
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
        }[];
        recentUsers: {
            status: string;
            id: string;
            idNumber: string | null;
            firstName: string;
            lastName: string;
            email: string;
            phoneNumber: string | null;
            createdAt: Date;
            emailVerified: boolean;
        }[];
    }>;
}
//# sourceMappingURL=dashboard.service.d.ts.map