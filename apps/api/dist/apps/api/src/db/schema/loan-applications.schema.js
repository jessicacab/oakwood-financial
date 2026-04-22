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
var loan_applications_schema_exports = {};
__export(loan_applications_schema_exports, {
  applicationNotes: () => applicationNotes,
  applicationStatusEnum: () => applicationStatusEnum,
  loanApplications: () => loanApplications
});
module.exports = __toCommonJS(loan_applications_schema_exports);
var import_pg_core = require("drizzle-orm/pg-core");
var import_auth = require("./auth.schema");
var import_loan_products = require("./loan-products.schema");
const applicationStatusEnum = (0, import_pg_core.pgEnum)("application_status", [
  "DRAFT",
  "SUBMITTED",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
  "CANCELLED"
]);
const loanApplications = (0, import_pg_core.pgTable)("loan_applications", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  applicationNumber: (0, import_pg_core.text)("application_number").unique(),
  userId: (0, import_pg_core.text)("user_id").notNull().references(() => import_auth.user.id, { onDelete: "cascade" }),
  productId: (0, import_pg_core.text)("product_id").notNull().references(() => import_loan_products.loanProducts.id),
  termId: (0, import_pg_core.text)("term_id").notNull().references(() => import_loan_products.loanProductTerms.id),
  requestedAmount: (0, import_pg_core.numeric)("requested_amount", { precision: 15, scale: 2 }).notNull(),
  declaredIncome: (0, import_pg_core.numeric)("declared_income", { precision: 15, scale: 2 }),
  declaredExpenses: (0, import_pg_core.numeric)("declared_expenses", { precision: 15, scale: 2 }),
  purpose: (0, import_pg_core.text)("purpose"),
  status: applicationStatusEnum("status").notNull().default("SUBMITTED"),
  submittedAt: (0, import_pg_core.timestamp)("submitted_at"),
  decidedAt: (0, import_pg_core.timestamp)("decided_at"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
const applicationNotes = (0, import_pg_core.pgTable)("application_notes", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  applicationId: (0, import_pg_core.text)("application_id").notNull().references(() => loanApplications.id, { onDelete: "cascade" }),
  authorId: (0, import_pg_core.text)("author_id").notNull().references(() => import_auth.user.id, { onDelete: "cascade" }),
  content: (0, import_pg_core.text)("content").notNull(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applicationNotes,
  applicationStatusEnum,
  loanApplications
});
//# sourceMappingURL=loan-applications.schema.js.map
