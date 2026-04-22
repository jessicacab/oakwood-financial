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
var user_loans_repository_exports = {};
__export(user_loans_repository_exports, {
  UserLoansRepository: () => UserLoansRepository
});
module.exports = __toCommonJS(user_loans_repository_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../../db");
var import_generate_number = require("../../lib/generate-number");
var import_user_loans = require("../../db/schema/user-loans.schema");
var import_loan_applications = require("../../db/schema/loan-applications.schema");
var import_loan_products = require("../../db/schema/loan-products.schema");
var import_auth = require("../../db/schema/auth.schema");
var import_loan_installments = require("../../db/schema/loan-installments.schema");
class UserLoansRepository {
  async findAll() {
    return import_db.db.select().from(import_user_loans.userLoans).orderBy((0, import_drizzle_orm.desc)(import_user_loans.userLoans.createdAt));
  }
  async findByUser(userId) {
    return import_db.db.select({
      ...(0, import_drizzle_orm.getTableColumns)(import_user_loans.userLoans),
      productName: import_loan_products.loanProducts.name,
      fixedMonthlyPayment: import_user_loans.userLoans.fixedMonthlyPayment
    }).from(import_user_loans.userLoans).leftJoin(import_loan_products.loanProducts, (0, import_drizzle_orm.eq)(import_user_loans.userLoans.productId, import_loan_products.loanProducts.id)).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.userId, userId)).orderBy((0, import_drizzle_orm.desc)(import_user_loans.userLoans.createdAt));
  }
  async findById(id) {
    const [row] = await import_db.db.select({
      ...(0, import_drizzle_orm.getTableColumns)(import_user_loans.userLoans),
      applicationNumber: import_loan_applications.loanApplications.applicationNumber,
      userIdNumber: import_auth.user.idNumber,
      userName: import_auth.user.name,
      userEmail: import_auth.user.email,
      userFirstName: import_auth.user.firstName,
      userLastName: import_auth.user.lastName,
      userPhone: import_auth.user.phoneNumber,
      productName: import_loan_products.loanProducts.name,
      fixedMonthlyPayment: import_user_loans.userLoans.fixedMonthlyPayment
    }).from(import_user_loans.userLoans).leftJoin(import_loan_applications.loanApplications, (0, import_drizzle_orm.eq)(import_user_loans.userLoans.applicationId, import_loan_applications.loanApplications.id)).leftJoin(import_auth.user, (0, import_drizzle_orm.eq)(import_user_loans.userLoans.userId, import_auth.user.id)).leftJoin(import_loan_products.loanProducts, (0, import_drizzle_orm.eq)(import_user_loans.userLoans.productId, import_loan_products.loanProducts.id)).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.id, id));
    return row ?? null;
  }
  async findByApplicationId(applicationId) {
    const [row] = await import_db.db.select().from(import_user_loans.userLoans).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.applicationId, applicationId));
    return row ?? null;
  }
  async findApplicationById(id) {
    const [row] = await import_db.db.select().from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, id));
    return row ?? null;
  }
  async findProductById(id) {
    const [row] = await import_db.db.select().from(import_loan_products.loanProducts).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.id, id));
    return row ?? null;
  }
  /**
   * Atomically creates the loan record and bulk-inserts all installment rows
   * in a single transaction, then stamps nextDueDate from the first installment.
   */
  async createWithInstallments(userId, productId, data, startDate, schedule) {
    const loanNumber = await (0, import_generate_number.generateLoanNumber)();
    return import_db.db.transaction(async (tx) => {
      const [loan] = await tx.insert(import_user_loans.userLoans).values({
        userId,
        loanNumber,
        applicationId: data.applicationId,
        productId,
        principalAmount: String(data.principalAmount),
        currency: data.currency,
        termMonths: data.termMonths,
        interestRate: String(data.interestRate),
        apr: data.apr !== void 0 ? String(data.apr) : null,
        originationFee: String(data.originationFee),
        status: "ACTIVE",
        startDate,
        disbursedAt: /* @__PURE__ */ new Date(),
        outstandingPrincipal: String(data.principalAmount),
        outstandingInterest: "0",
        outstandingFees: "0"
      }).returning();
      await tx.insert(import_loan_installments.loanInstallments).values(
        schedule.map((row) => ({
          loanId: loan.id,
          installmentNumber: row.installmentNumber,
          dueDate: row.dueDate,
          principalDue: row.principalDue,
          interestDue: row.interestDue,
          feesDue: row.feesDue,
          totalDue: row.totalDue,
          status: "UPCOMING"
        }))
      );
      const [updatedLoan] = await tx.update(import_user_loans.userLoans).set({ nextDueDate: schedule[0].dueDate, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.id, loan.id)).returning();
      return updatedLoan;
    });
  }
  async updateStatus(id, status) {
    const patch = {
      status,
      updatedAt: /* @__PURE__ */ new Date()
    };
    if (status === "DISBURSED")
      patch.disbursedAt = /* @__PURE__ */ new Date();
    if (["CLOSED", "DEFAULTED"].includes(status))
      patch.closedAt = /* @__PURE__ */ new Date();
    const [row] = await import_db.db.update(import_user_loans.userLoans).set(patch).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.id, id)).returning();
    return row ?? null;
  }
  async adjustBalances(id, data) {
    const patch = { updatedAt: /* @__PURE__ */ new Date() };
    if (data.outstandingPrincipal !== void 0) {
      patch.outstandingPrincipal = String(data.outstandingPrincipal);
    }
    if (data.outstandingInterest !== void 0) {
      patch.outstandingInterest = String(data.outstandingInterest);
    }
    if (data.outstandingFees !== void 0) {
      patch.outstandingFees = String(data.outstandingFees);
    }
    if (data.nextDueDate !== void 0) {
      patch.nextDueDate = data.nextDueDate ? new Date(data.nextDueDate) : null;
    }
    const [row] = await import_db.db.update(import_user_loans.userLoans).set(patch).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.id, id)).returning();
    return row ?? null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  UserLoansRepository
});
//# sourceMappingURL=user-loans.repository.js.map
