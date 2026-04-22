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
var loan_products_seed_exports = {};
__export(loan_products_seed_exports, {
  seedLoanProducts: () => seedLoanProducts
});
module.exports = __toCommonJS(loan_products_seed_exports);
var import_drizzle_orm = require("drizzle-orm");
var import__ = require("../index");
var import_loan_products = require("../schema/loan-products.schema");
const products = [
  {
    name: "Personal Loan \u2013 Small",
    currency: "USD",
    minAmount: "500",
    maxAmount: "5000",
    originationFee: "0.0200",
    // 2%
    lateFeeFixed: "10.00",
    lateFeeDailyRate: "0.0010",
    // 0.1% per day
    gracePeriodDays: 3,
    isActive: true,
    terms: [
      { termMonths: 3, interestRate: "0.0350", isActive: true },
      // 3.5% / month
      { termMonths: 6, interestRate: "0.0300", isActive: true },
      // 3.0%
      { termMonths: 12, interestRate: "0.0250", isActive: true }
      // 2.5%
    ]
  },
  {
    name: "Personal Loan \u2013 Medium",
    currency: "USD",
    minAmount: "5001",
    maxAmount: "25000",
    originationFee: "0.0150",
    // 1.5%
    lateFeeFixed: "25.00",
    lateFeeDailyRate: "0.0008",
    gracePeriodDays: 5,
    isActive: true,
    terms: [
      { termMonths: 6, interestRate: "0.0280", isActive: true },
      { termMonths: 12, interestRate: "0.0250", isActive: true },
      { termMonths: 18, interestRate: "0.0220", isActive: true },
      { termMonths: 24, interestRate: "0.0200", isActive: true }
    ]
  },
  {
    name: "Business Loan",
    currency: "USD",
    minAmount: "10000",
    maxAmount: "100000",
    originationFee: "0.0100",
    // 1%
    lateFeeFixed: "50.00",
    lateFeeDailyRate: "0.0005",
    gracePeriodDays: 7,
    isActive: true,
    terms: [
      { termMonths: 12, interestRate: "0.0220", isActive: true },
      { termMonths: 24, interestRate: "0.0200", isActive: true },
      { termMonths: 36, interestRate: "0.0180", isActive: true },
      { termMonths: 48, interestRate: "0.0160", isActive: true }
    ]
  },
  {
    name: "Emergency Loan",
    currency: "USD",
    minAmount: "100",
    maxAmount: "2000",
    originationFee: "0.0300",
    // 3%
    lateFeeFixed: "15.00",
    lateFeeDailyRate: "0.0015",
    gracePeriodDays: 1,
    isActive: true,
    terms: [
      { termMonths: 1, interestRate: "0.0500", isActive: true },
      // 5% / month
      { termMonths: 2, interestRate: "0.0480", isActive: true },
      { termMonths: 3, interestRate: "0.0450", isActive: true }
    ]
  }
];
async function seedLoanProducts() {
  console.log("\u{1F331} Seeding loan products...");
  for (const { terms, ...productData } of products) {
    const existing = await import__.db.select().from(import_loan_products.loanProducts).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.name, productData.name)).limit(1);
    let productId;
    if (existing.length > 0) {
      productId = existing[0].id;
      await import__.db.update(import_loan_products.loanProducts).set(productData).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.id, productId));
    } else {
      const [inserted] = await import__.db.insert(import_loan_products.loanProducts).values(productData).returning();
      productId = inserted.id;
    }
    for (const term of terms) {
      const existingTerm = await import__.db.select().from(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.productId, productId), (0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.termMonths, term.termMonths))).limit(1);
      if (existingTerm.length > 0) {
        await import__.db.update(import_loan_products.loanProductTerms).set(term).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.id, existingTerm[0].id));
      } else {
        await import__.db.insert(import_loan_products.loanProductTerms).values({ ...term, productId });
      }
    }
  }
  console.log(`\u2705 Seeded ${products.length} loan products with their terms.`);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  seedLoanProducts
});
//# sourceMappingURL=loan-products.seed.js.map
