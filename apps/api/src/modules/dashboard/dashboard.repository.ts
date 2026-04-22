import { count, sum, and, gte, eq, desc, notInArray } from 'drizzle-orm';
import { db } from '../../db';
import { user } from '../../db/schema/auth.schema';
import { loanApplications } from '../../db/schema/loan-applications.schema';
import { userLoans } from '../../db/schema/user-loans.schema';
import { loanProducts } from '../../db/schema/loan-products.schema';
import { checkDiscountingRequests } from '../../db/schema/check-discounting.schema';

export class DashboardRepository {
  async getStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [userCount] = await db.select({ count: count() }).from(user);

    const [activeAppsCount] = await db
      .select({ count: count() })
      .from(loanApplications)
      .where(notInArray(loanApplications.status, ['DRAFT', 'APPROVED', 'REJECTED', 'CANCELLED']));

    const [pendingReviewCount] = await db
      .select({ count: count() })
      .from(loanApplications)
      .where(eq(loanApplications.status, 'IN_REVIEW'));

    const [approvedThisMonth] = await db
      .select({ count: count() })
      .from(loanApplications)
      .where(and(
        eq(loanApplications.status, 'APPROVED'),
        gte(loanApplications.decidedAt, startOfMonth),
      ));

    const [rejectedThisMonth] = await db
      .select({ count: count() })
      .from(loanApplications)
      .where(and(
        eq(loanApplications.status, 'REJECTED'),
        gte(loanApplications.decidedAt, startOfMonth),
      ));

    const [loanVolume] = await db
      .select({ total: sum(userLoans.principalAmount) })
      .from(userLoans);

    const [checkRequestCount] = await db
      .select({ count: count() })
      .from(checkDiscountingRequests);

    return {
      totalUsers: Number(userCount.count),
      activeApplications: Number(activeAppsCount.count),
      pendingReview: Number(pendingReviewCount.count),
      approvedThisMonth: Number(approvedThisMonth.count),
      rejectedThisMonth: Number(rejectedThisMonth.count),
      totalLoanVolume: Number(loanVolume.total ?? 0),
      totalCheckRequests: Number(checkRequestCount.count),
    };
  }

  async getRecentApplications(limit = 5) {
    return db
      .select({
        id: loanApplications.id,
        applicationNumber: loanApplications.applicationNumber,
        userId: loanApplications.userId,
        userName: user.name,
        userEmail: user.email,
        userIdNumber: user.idNumber,
        productName: loanProducts.name,
        requestedAmount: loanApplications.requestedAmount,
        status: loanApplications.status,
        submittedAt: loanApplications.submittedAt,
        createdAt: loanApplications.createdAt,
      })
      .from(loanApplications)
      .innerJoin(user, eq(loanApplications.userId, user.id))
      .innerJoin(loanProducts, eq(loanApplications.productId, loanProducts.id))
      .orderBy(desc(loanApplications.createdAt))
      .limit(limit);
  }

  async getRecentUsers(limit = 4) {
    return db
      .select({
        id: user.id,
        idNumber: user.idNumber,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        createdAt: user.createdAt,
        emailVerified: user.emailVerified,
      })
      .from(user)
      .orderBy(desc(user.createdAt))
      .limit(limit);
  }

  async getRecentCheckRequests(limit = 5) {
    return db
      .select({
        id: checkDiscountingRequests.id,
        requestNumber: checkDiscountingRequests.requestNumber,
        userId: checkDiscountingRequests.userId,
        userName: user.name,
        userEmail: user.email,
        checkAmount: checkDiscountingRequests.checkAmount,
        currency: checkDiscountingRequests.currency,
        checkNumber: checkDiscountingRequests.checkNumber,
        status: checkDiscountingRequests.status,
        createdAt: checkDiscountingRequests.createdAt,
      })
      .from(checkDiscountingRequests)
      .innerJoin(user, eq(checkDiscountingRequests.userId, user.id))
      .orderBy(desc(checkDiscountingRequests.createdAt))
      .limit(limit);
  }
}
