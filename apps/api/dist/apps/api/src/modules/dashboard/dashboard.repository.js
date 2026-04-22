"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var dashboard_repository_exports = {};
__export(dashboard_repository_exports, {
  DashboardRepository: () => DashboardRepository
});
module.exports = __toCommonJS(dashboard_repository_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../../db");
var import_auth = require("../../db/schema/auth.schema");
var import_loan_applications = require("../../db/schema/loan-applications.schema");
var import_user_loans = require("../../db/schema/user-loans.schema");
var import_loan_products = require("../../db/schema/loan-products.schema");
class DashboardRepository {
  async getStats() {
    const now = /* @__PURE__ */ new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const [userCount] = await import_db.db.select({ count: (0, import_drizzle_orm.count)() }).from(import_auth.user);
    const [activeAppsCount] = await import_db.db.select({ count: (0, import_drizzle_orm.count)() }).from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.notInArray)(import_loan_applications.loanApplications.status, ["DRAFT", "APPROVED", "REJECTED", "CANCELLED"]));
    const [pendingReviewCount] = await import_db.db.select({ count: (0, import_drizzle_orm.count)() }).from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.status, "IN_REVIEW"));
    const [approvedThisMonth] = await import_db.db.select({ count: (0, import_drizzle_orm.count)() }).from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.status, "APPROVED"),
      (0, import_drizzle_orm.gte)(import_loan_applications.loanApplications.decidedAt, startOfMonth)
    ));
    const [rejectedThisMonth] = await import_db.db.select({ count: (0, import_drizzle_orm.count)() }).from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.status, "REJECTED"),
      (0, import_drizzle_orm.gte)(import_loan_applications.loanApplications.decidedAt, startOfMonth)
    ));
    const [loanVolume] = await import_db.db.select({ total: (0, import_drizzle_orm.sum)(import_user_loans.userLoans.principalAmount) }).from(import_user_loans.userLoans);
    return {
      totalUsers: Number(userCount.count),
      activeApplications: Number(activeAppsCount.count),
      pendingReview: Number(pendingReviewCount.count),
      approvedThisMonth: Number(approvedThisMonth.count),
      rejectedThisMonth: Number(rejectedThisMonth.count),
      totalLoanVolume: Number(loanVolume.total ?? 0)
    };
  }
  async getRecentApplications(limit = 4) {
    return import_db.db.select({
      id: import_loan_applications.loanApplications.id,
      applicationNumber: import_loan_applications.loanApplications.applicationNumber,
      userId: import_loan_applications.loanApplications.userId,
      userName: import_auth.user.name,
      userEmail: import_auth.user.email,
      userIdNumber: import_auth.user.idNumber,
      productName: import_loan_products.loanProducts.name,
      requestedAmount: import_loan_applications.loanApplications.requestedAmount,
      status: import_loan_applications.loanApplications.status,
      submittedAt: import_loan_applications.loanApplications.submittedAt,
      createdAt: import_loan_applications.loanApplications.createdAt
    }).from(import_loan_applications.loanApplications).innerJoin(import_auth.user, (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.userId, import_auth.user.id)).innerJoin(import_loan_products.loanProducts, (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.productId, import_loan_products.loanProducts.id)).orderBy((0, import_drizzle_orm.desc)(import_loan_applications.loanApplications.createdAt)).limit(limit);
  }
  async getRecentUsers(limit = 4) {
    return import_db.db.select({
      id: import_auth.user.id,
      idNumber: import_auth.user.idNumber,
      firstName: import_auth.user.firstName,
      lastName: import_auth.user.lastName,
      email: import_auth.user.email,
      phoneNumber: import_auth.user.phoneNumber,
      createdAt: import_auth.user.createdAt,
      emailVerified: import_auth.user.emailVerified
    }).from(import_auth.user).orderBy((0, import_drizzle_orm.desc)(import_auth.user.createdAt)).limit(limit);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DashboardRepository
});
//# sourceMappingURL=dashboard.repository.js.map
