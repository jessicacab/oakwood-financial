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
var user_loans_service_exports = {};
__export(user_loans_service_exports, {
  UserLoansService: () => UserLoansService
});
module.exports = __toCommonJS(user_loans_service_exports);
var import_user_loans = require("./user-loans.repository");
var import_amortization = require("../../lib/amortization");
var import_errors = require("../../lib/errors");
class UserLoansService {
  constructor(repo = new import_user_loans.UserLoansRepository()) {
    this.repo = repo;
  }
  async getAll() {
    return this.repo.findAll();
  }
  async getByUser(userId) {
    return this.repo.findByUser(userId);
  }
  async getById(id) {
    const loan = await this.repo.findById(id);
    if (!loan)
      throw (0, import_errors.notFound)();
    return loan;
  }
  /**
   * Officer creates a loan from an APPROVED application.
   * Pulls userId and productId from the application automatically.
   * Atomically generates the full Spitzer amortization schedule in the same transaction.
   */
  async create(data) {
    const application = await this.repo.findApplicationById(data.applicationId);
    if (!application)
      throw (0, import_errors.notFound)("Loan application not found");
    if (application.status !== "APPROVED") {
      throw (0, import_errors.badRequest)(`Application must be APPROVED to create a loan (current: ${application.status})`);
    }
    const existing = await this.repo.findByApplicationId(data.applicationId);
    if (existing)
      throw (0, import_errors.badRequest)("A loan already exists for this application");
    const product = await this.repo.findProductById(application.productId);
    if (!product)
      throw (0, import_errors.notFound)("Loan product not found");
    const startDate = data.startDate ? new Date(data.startDate) : /* @__PURE__ */ new Date();
    const schedule = (0, import_amortization.calculateAmortizationSchedule)(
      data.principalAmount,
      data.interestRate,
      data.termMonths,
      startDate
    );
    return this.repo.createWithInstallments(
      application.userId,
      application.productId,
      data,
      startDate,
      schedule
    );
  }
  async updateStatus(id, status) {
    await this.getById(id);
    return this.repo.updateStatus(id, status);
  }
  async adjustBalances(id, data) {
    await this.getById(id);
    return this.repo.adjustBalances(id, data);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  UserLoansService
});
//# sourceMappingURL=user-loans.service.js.map
