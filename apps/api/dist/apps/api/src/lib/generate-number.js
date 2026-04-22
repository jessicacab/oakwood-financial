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
var generate_number_exports = {};
__export(generate_number_exports, {
  generateApplicationNumber: () => generateApplicationNumber,
  generateLoanNumber: () => generateLoanNumber
});
module.exports = __toCommonJS(generate_number_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../db");
var import_loan_applications = require("../db/schema/loan-applications.schema");
var import_user_loans = require("../db/schema/user-loans.schema");
async function generateApplicationNumber() {
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const [row] = await import_db.db.select({ count: import_drizzle_orm.sql`count(*)::int` }).from(import_loan_applications.loanApplications).where(import_drizzle_orm.sql`extract(year from ${import_loan_applications.loanApplications.createdAt}) = ${year}`);
  const count = row?.count ?? 0;
  return `APP-${year}-${String(count + 1).padStart(4, "0")}`;
}
async function generateLoanNumber() {
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const [row] = await import_db.db.select({ count: import_drizzle_orm.sql`count(*)::int` }).from(import_user_loans.userLoans).where(import_drizzle_orm.sql`extract(year from ${import_user_loans.userLoans.createdAt}) = ${year}`);
  const count = row?.count ?? 0;
  return `LOAN-${year}-${String(count + 1).padStart(4, "0")}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateApplicationNumber,
  generateLoanNumber
});
//# sourceMappingURL=generate-number.js.map
