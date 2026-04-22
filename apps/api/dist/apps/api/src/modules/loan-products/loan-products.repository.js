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
var loan_products_repository_exports = {};
__export(loan_products_repository_exports, {
  LoanProductsRepository: () => LoanProductsRepository
});
module.exports = __toCommonJS(loan_products_repository_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../../db");
var import_loan_products = require("../../db/schema/loan-products.schema");
async function attachTerms(products) {
  if (products.length === 0)
    return products.map((p) => ({ ...p, terms: [] }));
  const allTerms = await import_db.db.select().from(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.isActive, true)).orderBy(import_loan_products.loanProductTerms.termMonths);
  return products.map((p) => ({
    ...p,
    terms: allTerms.filter((t) => t.productId === p.id)
  }));
}
class LoanProductsRepository {
  async findAll() {
    const rows = await import_db.db.select().from(import_loan_products.loanProducts).orderBy((0, import_drizzle_orm.desc)(import_loan_products.loanProducts.createdAt));
    return attachTerms(rows);
  }
  async findAllActive() {
    const rows = await import_db.db.select().from(import_loan_products.loanProducts).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.isActive, true)).orderBy((0, import_drizzle_orm.desc)(import_loan_products.loanProducts.createdAt));
    return attachTerms(rows);
  }
  async findById(id) {
    const [product] = await import_db.db.select().from(import_loan_products.loanProducts).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.id, id));
    if (!product)
      return null;
    const terms = await import_db.db.select().from(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.productId, id)).orderBy(import_loan_products.loanProductTerms.termMonths);
    return { ...product, terms };
  }
  async create(data) {
    const [row] = await import_db.db.insert(import_loan_products.loanProducts).values({
      name: data.name,
      currency: data.currency,
      minAmount: String(data.minAmount),
      maxAmount: String(data.maxAmount),
      originationFee: String(data.originationFee),
      lateFeeFixed: String(data.lateFeeFixed),
      lateFeeDailyRate: String(data.lateFeeDailyRate),
      gracePeriodDays: data.gracePeriodDays,
      isActive: data.isActive
    }).returning();
    return { ...row, terms: [] };
  }
  async update(id, data) {
    const patch = {};
    if (data.name !== void 0)
      patch.name = data.name;
    if (data.currency !== void 0)
      patch.currency = data.currency;
    if (data.minAmount !== void 0)
      patch.minAmount = String(data.minAmount);
    if (data.maxAmount !== void 0)
      patch.maxAmount = String(data.maxAmount);
    if (data.originationFee !== void 0)
      patch.originationFee = String(data.originationFee);
    if (data.lateFeeFixed !== void 0)
      patch.lateFeeFixed = String(data.lateFeeFixed);
    if (data.lateFeeDailyRate !== void 0)
      patch.lateFeeDailyRate = String(data.lateFeeDailyRate);
    if (data.gracePeriodDays !== void 0)
      patch.gracePeriodDays = data.gracePeriodDays;
    if (data.isActive !== void 0)
      patch.isActive = data.isActive;
    const [row] = await import_db.db.update(import_loan_products.loanProducts).set(patch).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.id, id)).returning();
    return row ? this.findById(row.id) : null;
  }
  async remove(id) {
    const [row] = await import_db.db.delete(import_loan_products.loanProducts).where((0, import_drizzle_orm.eq)(import_loan_products.loanProducts.id, id)).returning();
    return row ?? null;
  }
  // ─── Term CRUD ─────────────────────────────────────────────────────────────
  async findTermsByProductId(productId) {
    return import_db.db.select().from(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.productId, productId)).orderBy(import_loan_products.loanProductTerms.termMonths);
  }
  async findTermById(termId) {
    const [row] = await import_db.db.select().from(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.id, termId));
    return row ?? null;
  }
  async createTerm(productId, data) {
    const [row] = await import_db.db.insert(import_loan_products.loanProductTerms).values({
      productId,
      termMonths: data.termMonths,
      interestRate: String(data.interestRate),
      isActive: data.isActive
    }).returning();
    return row;
  }
  async updateTerm(termId, data) {
    const patch = {};
    if (data.termMonths !== void 0)
      patch.termMonths = data.termMonths;
    if (data.interestRate !== void 0)
      patch.interestRate = String(data.interestRate);
    if (data.isActive !== void 0)
      patch.isActive = data.isActive;
    const [row] = await import_db.db.update(import_loan_products.loanProductTerms).set(patch).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.id, termId)).returning();
    return row ?? null;
  }
  async deleteTerm(termId) {
    const [row] = await import_db.db.delete(import_loan_products.loanProductTerms).where((0, import_drizzle_orm.eq)(import_loan_products.loanProductTerms.id, termId)).returning();
    return row ?? null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LoanProductsRepository
});
//# sourceMappingURL=loan-products.repository.js.map
