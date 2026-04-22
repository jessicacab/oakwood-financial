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
var installments_repository_exports = {};
__export(installments_repository_exports, {
  InstallmentsRepository: () => InstallmentsRepository
});
module.exports = __toCommonJS(installments_repository_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../../db");
var import_loan_installments = require("../../db/schema/loan-installments.schema");
class InstallmentsRepository {
  async findByLoanId(loanId) {
    return import_db.db.select().from(import_loan_installments.loanInstallments).where((0, import_drizzle_orm.eq)(import_loan_installments.loanInstallments.loanId, loanId)).orderBy(import_loan_installments.loanInstallments.installmentNumber);
  }
  async findById(id) {
    const [row] = await import_db.db.select().from(import_loan_installments.loanInstallments).where((0, import_drizzle_orm.eq)(import_loan_installments.loanInstallments.id, id));
    return row ?? null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  InstallmentsRepository
});
//# sourceMappingURL=installments.repository.js.map
