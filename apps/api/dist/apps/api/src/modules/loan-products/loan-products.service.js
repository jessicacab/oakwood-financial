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
var loan_products_service_exports = {};
__export(loan_products_service_exports, {
  LoanProductsService: () => LoanProductsService
});
module.exports = __toCommonJS(loan_products_service_exports);
var import_loan_products = require("./loan-products.repository");
var import_errors = require("../../lib/errors");
class LoanProductsService {
  constructor(repo = new import_loan_products.LoanProductsRepository()) {
    this.repo = repo;
  }
  /** Returns all products – used for admin listing */
  async getAll() {
    return this.repo.findAll();
  }
  /** Returns all active products with their active terms – used for client dropdown/form */
  async getOptions() {
    return this.repo.findAllActive();
  }
  async getById(id) {
    const product = await this.repo.findById(id);
    if (!product)
      throw (0, import_errors.notFound)("Loan product not found");
    return product;
  }
  async create(data) {
    return this.repo.create(data);
  }
  async update(id, data) {
    await this.getById(id);
    return this.repo.update(id, data);
  }
  async remove(id) {
    await this.getById(id);
    return this.repo.remove(id);
  }
  // ─── Term Management ───────────────────────────────────────────────────────
  async getTerms(productId) {
    await this.getById(productId);
    return this.repo.findTermsByProductId(productId);
  }
  async addTerm(productId, data) {
    await this.getById(productId);
    return this.repo.createTerm(productId, data);
  }
  async updateTerm(productId, termId, data) {
    await this.getById(productId);
    const term = await this.repo.findTermById(termId);
    if (!term || term.productId !== productId)
      throw (0, import_errors.notFound)("Term not found for this product");
    return this.repo.updateTerm(termId, data);
  }
  async removeTerm(productId, termId) {
    await this.getById(productId);
    const term = await this.repo.findTermById(termId);
    if (!term || term.productId !== productId)
      throw (0, import_errors.notFound)("Term not found for this product");
    return this.repo.deleteTerm(termId);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LoanProductsService
});
//# sourceMappingURL=loan-products.service.js.map
