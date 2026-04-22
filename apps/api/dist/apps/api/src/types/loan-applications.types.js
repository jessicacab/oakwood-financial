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
var loan_applications_types_exports = {};
__export(loan_applications_types_exports, {
  applicationStatusSchema: () => applicationStatusSchema,
  createLoanApplicationSchema: () => createLoanApplicationSchema,
  createNoteSchema: () => createNoteSchema,
  loanApplicationParamsSchema: () => loanApplicationParamsSchema,
  loanApplicationSchema: () => loanApplicationSchema,
  updateLoanApplicationSchema: () => updateLoanApplicationSchema,
  updateLoanApplicationStatusSchema: () => updateLoanApplicationStatusSchema
});
module.exports = __toCommonJS(loan_applications_types_exports);
var import_zod = require("zod");
const applicationStatusSchema = import_zod.z.enum([
  "DRAFT",
  "SUBMITTED",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
  "CANCELLED"
]);
const loanApplicationSchema = import_zod.z.object({
  id: import_zod.z.string(),
  userId: import_zod.z.string(),
  userName: import_zod.z.string().optional(),
  userEmail: import_zod.z.string().optional(),
  productId: import_zod.z.string(),
  termId: import_zod.z.string(),
  term: import_zod.z.string(),
  product: import_zod.z.string(),
  requestedAmount: import_zod.z.string(),
  declaredIncome: import_zod.z.string().nullable(),
  declaredExpenses: import_zod.z.string().nullable(),
  purpose: import_zod.z.string().nullable(),
  status: applicationStatusSchema,
  submittedAt: import_zod.z.date().nullable(),
  decidedAt: import_zod.z.date().nullable(),
  createdAt: import_zod.z.date()
});
const createLoanApplicationSchema = import_zod.z.object({
  productId: import_zod.z.string().min(1, "Product is required"),
  termId: import_zod.z.string().min(1, "Term is required"),
  requestedAmount: import_zod.z.number().positive("Amount must be positive"),
  declaredIncome: import_zod.z.number().positive().optional(),
  declaredExpenses: import_zod.z.number().min(0).optional(),
  purpose: import_zod.z.string().min(1).optional()
});
const updateLoanApplicationSchema = createLoanApplicationSchema.partial().extend({
  notes: import_zod.z.string().optional()
});
const updateLoanApplicationStatusSchema = import_zod.z.object({
  status: applicationStatusSchema
});
const createNoteSchema = import_zod.z.object({
  content: import_zod.z.string().min(1, "Note content cannot be empty")
});
const loanApplicationParamsSchema = import_zod.z.object({
  id: import_zod.z.string().min(1, "Invalid application id")
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applicationStatusSchema,
  createLoanApplicationSchema,
  createNoteSchema,
  loanApplicationParamsSchema,
  loanApplicationSchema,
  updateLoanApplicationSchema,
  updateLoanApplicationStatusSchema
});
//# sourceMappingURL=loan-applications.types.js.map
