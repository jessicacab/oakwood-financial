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
var installments_service_exports = {};
__export(installments_service_exports, {
  InstallmentsService: () => InstallmentsService
});
module.exports = __toCommonJS(installments_service_exports);
var import_installments = require("./installments.repository");
var import_user_loans = require("../user-loans/user-loans.repository");
var import_errors = require("../../lib/errors");
class InstallmentsService {
  constructor(repo = new import_installments.InstallmentsRepository(), loansRepo = new import_user_loans.UserLoansRepository()) {
    this.repo = repo;
    this.loansRepo = loansRepo;
  }
  /** Officer view — any loan's installment schedule */
  async getByLoan(loanId) {
    const loan = await this.loansRepo.findById(loanId);
    if (!loan)
      throw (0, import_errors.notFound)("Loan not found");
    return this.repo.findByLoanId(loanId);
  }
  /** Borrower view — only installments for a loan that belongs to the user */
  async getByLoanForUser(loanId, userId) {
    const loan = await this.loansRepo.findById(loanId);
    if (!loan)
      throw (0, import_errors.notFound)("Loan not found");
    if (loan.userId !== userId)
      throw (0, import_errors.forbidden)();
    return this.repo.findByLoanId(loanId);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  InstallmentsService
});
//# sourceMappingURL=installments.service.js.map
