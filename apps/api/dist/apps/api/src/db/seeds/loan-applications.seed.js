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
var loan_applications_seed_exports = {};
__export(loan_applications_seed_exports, {
  seedLoanApplications: () => seedLoanApplications
});
module.exports = __toCommonJS(loan_applications_seed_exports);
var import_drizzle_orm = require("drizzle-orm");
var import__ = require("../index");
var import_loan_applications = require("../schema/loan-applications.schema");
var import_loan_products = require("../schema/loan-products.schema");
var import_auth = require("../schema/auth.schema");
const applications = [
  {
    applicationNumber: "APP-2026-0001",
    borrowerEmail: "borrower@loanapp.com",
    productName: "Personal Loan \u2013 Small",
    termMonths: 12,
    requestedAmount: "3000.00",
    declaredIncome: "5000.00",
    declaredExpenses: "1500.00",
    purpose: "Home renovation",
    status: "APPROVED"
  },
  {
    applicationNumber: "APP-2026-0002",
    borrowerEmail: "borrower@loanapp.com",
    productName: "Personal Loan \u2013 Medium",
    termMonths: 24,
    requestedAmount: "15000.00",
    declaredIncome: "5000.00",
    declaredExpenses: "1500.00",
    purpose: "Debt consolidation",
    status: "IN_REVIEW"
  },
  {
    applicationNumber: "APP-2026-0003",
    borrowerEmail: "borrower@loanapp.com",
    productName: "Emergency Loan",
    termMonths: 3,
    requestedAmount: "1000.00",
    declaredIncome: "5000.00",
    declaredExpenses: "1500.00",
    purpose: "Medical expenses",
    status: "SUBMITTED"
  }
];
async function seedLoanApplications() {
  console.log("\u{1F4CB} Seeding loan applications...");
  for (const seed of applications) {
    const [borrower] = await import__.db.select().from(import_auth.user).where((0, import_drizzle_orm.eq)(import_auth.user.email, seed.borrowerEmail)).limit(1);
    if (!borrower) {
      console.log(`   \u26A0 Skipped ${seed.applicationNumber}: user ${seed.borrowerEmail} not found`);
      continue;
    }
    const [product] = await import__.db.select().from(import_loan_products.loanProducts).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.name, seed.productName)).limit(1);
    if (!product) {
      console.log(`   \u26A0 Skipped ${seed.applicationNumber}: product "${seed.productName}" not found`);
      continue;
    }
    const [term] = await import__.db.select().from(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.productId, product.id), (0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.termMonths, seed.termMonths))).limit(1);
    if (!term) {
      console.log(`   \u26A0 Skipped ${seed.applicationNumber}: term ${seed.termMonths}mo not found for "${seed.productName}"`);
      continue;
    }
    const existing = await import__.db.select().from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.applicationNumber, seed.applicationNumber)).limit(1);
    const record = {
      userId: borrower.id,
      productId: product.id,
      termId: term.id,
      requestedAmount: seed.requestedAmount,
      declaredIncome: seed.declaredIncome,
      declaredExpenses: seed.declaredExpenses,
      purpose: seed.purpose,
      status: seed.status,
      submittedAt: /* @__PURE__ */ new Date(),
      decidedAt: seed.status === "APPROVED" || seed.status === "REJECTED" ? /* @__PURE__ */ new Date() : null
    };
    if (existing.length > 0) {
      await import__.db.update(import_loan_applications.loanApplications).set(record).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, existing[0].id));
      console.log(`   \u2714 Updated: ${seed.applicationNumber}`);
    } else {
      await import__.db.insert(import_loan_applications.loanApplications).values({ ...record, applicationNumber: seed.applicationNumber });
      console.log(`   \u2714 Created: ${seed.applicationNumber}`);
    }
  }
  console.log(`\u2705 Seeded ${applications.length} loan applications.`);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  seedLoanApplications
});
//# sourceMappingURL=loan-applications.seed.js.map
