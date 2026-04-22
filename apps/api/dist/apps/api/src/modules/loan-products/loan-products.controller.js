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
var loan_products_controller_exports = {};
__export(loan_products_controller_exports, {
  loanProductsController: () => loanProductsController
});
module.exports = __toCommonJS(loan_products_controller_exports);
var import_loan_products = require("./loan-products.service");
var import_loan_products2 = require("../../types/loan-products.types");
const service = new import_loan_products.LoanProductsService();
const loanProductsController = {
  /** GET /api/loan-products – all products (admin) */
  async getAll(_req, reply) {
    const data = await service.getAll();
    return reply.send({ data });
  },
  /** GET /api/loan-products/options – active products for client dropdown */
  async getOptions(_req, reply) {
    const data = await service.getOptions();
    return reply.send({ data });
  },
  /** GET /api/loan-products/:id */
  async getById(req, reply) {
    const { id } = import_loan_products2.loanProductParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  },
  /** POST /api/loan-products */
  async create(req, reply) {
    const body = import_loan_products2.createLoanProductSchema.parse(req.body);
    const data = await service.create(body);
    return reply.status(201).send({ data });
  },
  /** PATCH /api/loan-products/:id */
  async update(req, reply) {
    const { id } = import_loan_products2.loanProductParamsSchema.parse(req.params);
    const body = import_loan_products2.updateLoanProductSchema.parse(req.body);
    const data = await service.update(id, body);
    return reply.send({ data });
  },
  /** DELETE /api/loan-products/:id */
  async remove(req, reply) {
    const { id } = import_loan_products2.loanProductParamsSchema.parse(req.params);
    await service.remove(id);
    return reply.status(204).send();
  },
  // ─── Term handlers ──────────────────────────────────────────────────────────
  /** GET /api/loan-products/:id/terms */
  async getTerms(req, reply) {
    const { id } = import_loan_products2.loanProductParamsSchema.parse(req.params);
    const data = await service.getTerms(id);
    return reply.send({ data });
  },
  /** POST /api/loan-products/:id/terms */
  async addTerm(req, reply) {
    const { id } = import_loan_products2.loanProductParamsSchema.parse(req.params);
    const body = import_loan_products2.createLoanProductTermSchema.parse(req.body);
    const data = await service.addTerm(id, body);
    return reply.status(201).send({ data });
  },
  /** PATCH /api/loan-products/:id/terms/:termId */
  async updateTerm(req, reply) {
    const { id, termId } = import_loan_products2.loanProductTermParamsSchema.parse(req.params);
    const body = import_loan_products2.updateLoanProductTermSchema.parse(req.body);
    const data = await service.updateTerm(id, termId, body);
    return reply.send({ data });
  },
  /** DELETE /api/loan-products/:id/terms/:termId */
  async removeTerm(req, reply) {
    const { id, termId } = import_loan_products2.loanProductTermParamsSchema.parse(req.params);
    await service.removeTerm(id, termId);
    return reply.status(204).send();
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanProductsController
});
//# sourceMappingURL=loan-products.controller.js.map
