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
var backfill_numbers_seed_exports = {};
__export(backfill_numbers_seed_exports, {
  backfillApplicationNumbers: () => backfillApplicationNumbers,
  backfillLoanNumbers: () => backfillLoanNumbers
});
module.exports = __toCommonJS(backfill_numbers_seed_exports);
var import_drizzle_orm = require("drizzle-orm");
var import__ = require("../index");
var import_loan_applications = require("../schema/loan-applications.schema");
var import_user_loans = require("../schema/user-loans.schema");
async function backfillApplicationNumbers() {
  const rows = await import__.db.select({ id: import_loan_applications.loanApplications.id, createdAt: import_loan_applications.loanApplications.createdAt }).from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.isNull)(import_loan_applications.loanApplications.applicationNumber)).orderBy((0, import_drizzle_orm.asc)(import_loan_applications.loanApplications.createdAt));
  if (rows.length === 0) {
    console.log("  No loan applications to backfill.");
    return;
  }
  const byYear = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const year = row.createdAt.getFullYear();
    if (!byYear.has(year))
      byYear.set(year, []);
    byYear.get(year).push(row);
  }
  let updated = 0;
  for (const [year, yearRows] of byYear) {
    for (let i = 0; i < yearRows.length; i++) {
      const applicationNumber = `APP-${year}-${String(i + 1).padStart(4, "0")}`;
      await import__.db.update(import_loan_applications.loanApplications).set({ applicationNumber }).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, yearRows[i].id));
      updated++;
    }
  }
  console.log(`  \u2713 Backfilled ${updated} application number(s).`);
}
async function backfillLoanNumbers() {
  const rows = await import__.db.select({ id: import_user_loans.userLoans.id, createdAt: import_user_loans.userLoans.createdAt }).from(import_user_loans.userLoans).where((0, import_drizzle_orm.isNull)(import_user_loans.userLoans.loanNumber)).orderBy((0, import_drizzle_orm.asc)(import_user_loans.userLoans.createdAt));
  if (rows.length === 0) {
    console.log("  No user loans to backfill.");
    return;
  }
  const byYear = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const year = row.createdAt.getFullYear();
    if (!byYear.has(year))
      byYear.set(year, []);
    byYear.get(year).push(row);
  }
  let updated = 0;
  for (const [year, yearRows] of byYear) {
    for (let i = 0; i < yearRows.length; i++) {
      const loanNumber = `LOAN-${year}-${String(i + 1).padStart(4, "0")}`;
      await import__.db.update(import_user_loans.userLoans).set({ loanNumber }).where((0, import_drizzle_orm.eq)(import_user_loans.userLoans.id, yearRows[i].id));
      updated++;
    }
  }
  console.log(`  \u2713 Backfilled ${updated} loan number(s).`);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  backfillApplicationNumbers,
  backfillLoanNumbers
});
//# sourceMappingURL=backfill-numbers.seed.js.map
