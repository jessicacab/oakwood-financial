"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var loan_applications_service_exports = {};
__export(loan_applications_service_exports, {
  LoanApplicationsService: () => LoanApplicationsService
});
module.exports = __toCommonJS(loan_applications_service_exports);
var import_loan_applications = require("./loan-applications.repository");
var import_loan_documents = require("../loan-documents/loan-documents.repository");
var import_loan_products = require("../loan-products/loan-products.repository");
var import_s3 = require("../../lib/s3");
var import_errors = require("../../lib/errors");
var import_db = require("../../db");
var import_user_loans = require("../../db/schema/user-loans.schema");
var import_loan_installments = require("../../db/schema/loan-installments.schema");
var import_loan_applications2 = require("../../db/schema/loan-applications.schema");
var import_amortization = require("../../lib/amortization");
var import_generate_number = require("../../lib/generate-number");
var import_drizzle_orm = require("drizzle-orm");
class LoanApplicationsService {
  constructor(repo = new import_loan_applications.LoanApplicationsRepository(), docsRepo = new import_loan_documents.LoanDocumentsRepository(), productsRepo = new import_loan_products.LoanProductsRepository()) {
    this.repo = repo;
    this.docsRepo = docsRepo;
    this.productsRepo = productsRepo;
  }
  /** All applications – for admin/officer view */
  async getAll() {
    return this.repo.findAll();
  }
  /** Applications belonging to a specific borrower */
  async getByUser(userId) {
    return this.repo.findByUser(userId);
  }
  async getById(id) {
    const app = await this.repo.findById(id);
    if (!app)
      throw (0, import_errors.notFound)();
    return app;
  }
  /** Borrower creates a new application + optionally uploads documents */
  async create(userId, data, files = []) {
    const product = await this.productsRepo.findById(data.productId);
    if (!product)
      throw (0, import_errors.badRequest)("Loan product not found");
    const term = await this.productsRepo.findTermById(data.termId);
    if (!term || term.productId !== data.productId) {
      throw (0, import_errors.badRequest)("Selected term does not belong to the chosen product");
    }
    if (!term.isActive)
      throw (0, import_errors.badRequest)("Selected term is no longer active");
    const amount = Number(data.requestedAmount);
    const min = Number(product.minAmount);
    const max = Number(product.maxAmount);
    if (amount < min || amount > max) {
      throw (0, import_errors.badRequest)(
        `Requested amount must be between ${min} and ${max} for this product`
      );
    }
    const application = await this.repo.create(userId, data);
    if (files.length > 0) {
      const uploads = await Promise.all(
        files.map(
          (f) => (0, import_s3.uploadToS3)({
            buffer: f.buffer,
            originalName: f.originalName,
            mimeType: f.mimeType,
            folder: `loan-applications/${application.id}`
          })
        )
      );
      await this.docsRepo.createMany(
        uploads.map((result, i) => ({
          ...result,
          applicationId: application.id,
          type: files[i].documentType,
          uploadedBy: userId
        }))
      );
    }
    return application;
  }
  /** Borrower edits a DRAFT application */
  async update(id, data) {
    const app = await this.getById(id);
    if (app.status !== "DRAFT") {
      throw (0, import_errors.badRequest)("Only DRAFT applications can be edited");
    }
    return this.repo.update(id, data);
  }
  /** Officer transitions the status */
  async updateStatus(id, status) {
    const app = await this.getById(id);
    if (app.status === "APPROVED") {
      throw (0, import_errors.badRequest)("Approved applications cannot have their status changed");
    }
    if (status === "APPROVED") {
      const [term, product] = await Promise.all([
        this.productsRepo.findTermById(app.termId),
        this.productsRepo.findById(app.productId)
      ]);
      if (!term)
        throw (0, import_errors.badRequest)("Loan term not found for this application");
      if (!product)
        throw (0, import_errors.badRequest)("Loan product not found for this application");
      const loanNumber = await (0, import_generate_number.generateLoanNumber)();
      const startDate = /* @__PURE__ */ new Date();
      const schedule = (0, import_amortization.calculateAmortizationSchedule)(
        Number(app.requestedAmount),
        // still safe — read before tx
        Number(term.interestRate),
        term.termMonths,
        startDate
      );
      return import_db.db.transaction(async (tx) => {
        const [updatedApp] = await tx.update(import_loan_applications2.loanApplications).set({ status: "APPROVED", decidedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm.eq)(import_loan_applications2.loanApplications.id, id)).returning();
        const [loan] = await tx.insert(import_user_loans.userLoans).values({
          userId: updatedApp.userId,
          loanNumber,
          applicationId: id,
          productId: updatedApp.productId,
          principalAmount: String(updatedApp.requestedAmount),
          currency: product.currency,
          termMonths: term.termMonths,
          interestRate: String(term.interestRate),
          originationFee: String(product.originationFee),
          fixedMonthlyPayment: String(schedule[0].totalDue),
          status: "ACTIVE",
          startDate,
          disbursedAt: startDate,
          outstandingPrincipal: String(updatedApp.requestedAmount),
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
        await tx.update(import_user_loans.userLoans).set({ nextDueDate: schedule[0].dueDate, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.id, loan.id));
        return updatedApp;
      });
    }
    return this.repo.updateStatus(id, status);
  }
  /** Only DRAFT applications can be deleted */
  async remove(id) {
    const app = await this.getById(id);
    if (app.status !== "DRAFT") {
      throw (0, import_errors.badRequest)("Only DRAFT applications can be deleted");
    }
    return this.repo.remove(id);
  }
  /** Get all notes for an application */
  async getNotes(applicationId) {
    await this.getById(applicationId);
    return this.repo.findNotes(applicationId);
  }
  /** Add a note to an application */
  async addNote(applicationId, authorId, data) {
    await this.getById(applicationId);
    return this.repo.addNote(applicationId, authorId, data.content);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LoanApplicationsService
});
//# sourceMappingURL=loan-applications.service.js.map
