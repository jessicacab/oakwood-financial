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
var user_loans_types_exports = {};
__export(user_loans_types_exports, {
  adjustBalancesSchema: () => adjustBalancesSchema,
  createUserLoanSchema: () => createUserLoanSchema,
  loanStatusSchema: () => loanStatusSchema,
  updateUserLoanStatusSchema: () => updateUserLoanStatusSchema,
  userLoanParamsSchema: () => userLoanParamsSchema,
  userLoanSchema: () => userLoanSchema
});
module.exports = __toCommonJS(user_loans_types_exports);
var import_zod = require("zod");
const loanStatusSchema = import_zod.z.enum([
  "PENDING_DISBURSE",
  "DISBURSED",
  "ACTIVE",
  "DELINQUENT",
  "CLOSED",
  "DEFAULTED"
]);
const userLoanSchema = import_zod.z.object({
  id: import_zod.z.string(),
  userId: import_zod.z.string(),
  applicationId: import_zod.z.string(),
  productId: import_zod.z.string(),
  principalAmount: import_zod.z.string(),
  currency: import_zod.z.string(),
  termMonths: import_zod.z.number().int(),
  interestRate: import_zod.z.string(),
  apr: import_zod.z.string().nullable(),
  originationFee: import_zod.z.string(),
  status: loanStatusSchema,
  startDate: import_zod.z.date().nullable(),
  disbursedAt: import_zod.z.date().nullable(),
  closedAt: import_zod.z.date().nullable(),
  outstandingPrincipal: import_zod.z.string(),
  outstandingInterest: import_zod.z.string(),
  outstandingFees: import_zod.z.string(),
  nextDueDate: import_zod.z.date().nullable(),
  createdAt: import_zod.z.date(),
  updatedAt: import_zod.z.date()
});
const createUserLoanSchema = import_zod.z.object({
  applicationId: import_zod.z.string().min(1, "Application ID is required"),
  principalAmount: import_zod.z.number().positive("Principal must be positive"),
  currency: import_zod.z.string().length(3).default("USD"),
  termMonths: import_zod.z.number().int().min(1),
  interestRate: import_zod.z.number().min(0).max(1),
  apr: import_zod.z.number().min(0).max(1).optional(),
  originationFee: import_zod.z.number().min(0).max(1),
  startDate: import_zod.z.string().datetime().optional()
});
const updateUserLoanStatusSchema = import_zod.z.object({
  status: loanStatusSchema
});
const adjustBalancesSchema = import_zod.z.object({
  outstandingPrincipal: import_zod.z.number().min(0).optional(),
  outstandingInterest: import_zod.z.number().min(0).optional(),
  outstandingFees: import_zod.z.number().min(0).optional(),
  nextDueDate: import_zod.z.string().datetime().nullable().optional()
});
const userLoanParamsSchema = import_zod.z.object({
  id: import_zod.z.string().min(1, "Invalid loan id")
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  adjustBalancesSchema,
  createUserLoanSchema,
  loanStatusSchema,
  updateUserLoanStatusSchema,
  userLoanParamsSchema,
  userLoanSchema
});
//# sourceMappingURL=user-loans.types.js.map
