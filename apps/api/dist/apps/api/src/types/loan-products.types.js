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
var loan_products_types_exports = {};
__export(loan_products_types_exports, {
  createLoanProductSchema: () => createLoanProductSchema,
  createLoanProductTermSchema: () => createLoanProductTermSchema,
  loanProductOptionSchema: () => loanProductOptionSchema,
  loanProductParamsSchema: () => loanProductParamsSchema,
  loanProductSchema: () => loanProductSchema,
  loanProductTermParamsSchema: () => loanProductTermParamsSchema,
  loanProductTermSchema: () => loanProductTermSchema,
  updateLoanProductSchema: () => updateLoanProductSchema,
  updateLoanProductTermSchema: () => updateLoanProductTermSchema
});
module.exports = __toCommonJS(loan_products_types_exports);
var import_zod = require("zod");
const loanProductTermSchema = import_zod.z.object({
  id: import_zod.z.string(),
  productId: import_zod.z.string(),
  termMonths: import_zod.z.number().int(),
  interestRate: import_zod.z.string(),
  isActive: import_zod.z.boolean(),
  createdAt: import_zod.z.date()
});
const createLoanProductTermSchema = import_zod.z.object({
  termMonths: import_zod.z.number().int().min(1, "Term must be at least 1 month"),
  interestRate: import_zod.z.number().min(0).max(1, "Interest rate must be between 0 and 1 (e.g. 0.07 = 7%)"),
  isActive: import_zod.z.boolean().default(true)
});
const updateLoanProductTermSchema = createLoanProductTermSchema.partial();
const loanProductSchema = import_zod.z.object({
  id: import_zod.z.string(),
  name: import_zod.z.string(),
  currency: import_zod.z.string(),
  minAmount: import_zod.z.string(),
  maxAmount: import_zod.z.string(),
  originationFee: import_zod.z.string(),
  lateFeeFixed: import_zod.z.string(),
  lateFeeDailyRate: import_zod.z.string(),
  gracePeriodDays: import_zod.z.number().int(),
  isActive: import_zod.z.boolean(),
  createdAt: import_zod.z.date(),
  terms: import_zod.z.array(loanProductTermSchema).optional()
});
const loanProductOptionSchema = import_zod.z.object({
  id: import_zod.z.string(),
  name: import_zod.z.string(),
  currency: import_zod.z.string(),
  minAmount: import_zod.z.string(),
  maxAmount: import_zod.z.string(),
  originationFee: import_zod.z.string(),
  lateFeeFixed: import_zod.z.string(),
  lateFeeDailyRate: import_zod.z.string(),
  gracePeriodDays: import_zod.z.number().int(),
  terms: import_zod.z.array(loanProductTermSchema)
});
const createLoanProductBaseSchema = import_zod.z.object({
  name: import_zod.z.string().min(1, "Name is required"),
  currency: import_zod.z.string().length(3, "Currency must be a 3-letter code").default("USD"),
  minAmount: import_zod.z.number().positive(),
  maxAmount: import_zod.z.number().positive(),
  originationFee: import_zod.z.number().min(0).max(1).default(0),
  lateFeeFixed: import_zod.z.number().min(0).default(0),
  lateFeeDailyRate: import_zod.z.number().min(0).max(1).default(0),
  gracePeriodDays: import_zod.z.number().int().min(0).default(0),
  isActive: import_zod.z.boolean().default(true)
});
const createLoanProductSchema = createLoanProductBaseSchema.refine((d) => d.maxAmount > d.minAmount, {
  message: "maxAmount must be greater than minAmount",
  path: ["maxAmount"]
});
const updateLoanProductSchema = createLoanProductBaseSchema.partial();
const loanProductParamsSchema = import_zod.z.object({
  id: import_zod.z.string().uuid("Invalid product id")
});
const loanProductTermParamsSchema = import_zod.z.object({
  id: import_zod.z.string().uuid("Invalid product id"),
  termId: import_zod.z.string().uuid("Invalid term id")
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createLoanProductSchema,
  createLoanProductTermSchema,
  loanProductOptionSchema,
  loanProductParamsSchema,
  loanProductSchema,
  loanProductTermParamsSchema,
  loanProductTermSchema,
  updateLoanProductSchema,
  updateLoanProductTermSchema
});
//# sourceMappingURL=loan-products.types.js.map
