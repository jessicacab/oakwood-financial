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
var user_loans_schema_exports = {};
__export(user_loans_schema_exports, {
  loanStatusEnum: () => loanStatusEnum,
  userLoans: () => userLoans
});
module.exports = __toCommonJS(user_loans_schema_exports);
var import_pg_core = require("drizzle-orm/pg-core");
var import_auth = require("./auth.schema");
var import_loan_applications = require("./loan-applications.schema");
var import_loan_products = require("./loan-products.schema");
const loanStatusEnum = (0, import_pg_core.pgEnum)("loan_status", [
  "PENDING_DISBURSE",
  "DISBURSED",
  "ACTIVE",
  "DELINQUENT",
  "CLOSED",
  "DEFAULTED"
]);
const userLoans = (0, import_pg_core.pgTable)("user_loans", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  loanNumber: (0, import_pg_core.text)("loan_number").unique(),
  userId: (0, import_pg_core.text)("user_id").notNull().references(() => import_auth.user.id),
  applicationId: (0, import_pg_core.text)("application_id").notNull().unique().references(() => import_loan_applications.loanApplications.id),
  productId: (0, import_pg_core.text)("product_id").notNull().references(() => import_loan_products.loanProducts.id),
  // Snapshots from the product at disbursement time
  principalAmount: (0, import_pg_core.numeric)("principal_amount", { precision: 15, scale: 2 }).notNull(),
  currency: (0, import_pg_core.text)("currency").notNull().default("USD"),
  termMonths: (0, import_pg_core.integer)("term_months").notNull(),
  interestRate: (0, import_pg_core.numeric)("interest_rate", { precision: 6, scale: 4 }).notNull(),
  apr: (0, import_pg_core.numeric)("apr", { precision: 6, scale: 4 }),
  originationFee: (0, import_pg_core.numeric)("origination_fee", { precision: 6, scale: 4 }).notNull(),
  status: loanStatusEnum("status").notNull().default("PENDING_DISBURSE"),
  startDate: (0, import_pg_core.timestamp)("start_date"),
  disbursedAt: (0, import_pg_core.timestamp)("disbursed_at"),
  closedAt: (0, import_pg_core.timestamp)("closed_at"),
  // Running balances
  fixedMonthlyPayment: (0, import_pg_core.numeric)("fixed_monthly_payment", { precision: 15, scale: 2 }),
  outstandingPrincipal: (0, import_pg_core.numeric)("outstanding_principal", { precision: 15, scale: 2 }).notNull(),
  outstandingInterest: (0, import_pg_core.numeric)("outstanding_interest", { precision: 15, scale: 2 }).notNull().default("0"),
  outstandingFees: (0, import_pg_core.numeric)("outstanding_fees", { precision: 15, scale: 2 }).notNull().default("0"),
  nextDueDate: (0, import_pg_core.timestamp)("next_due_date"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow().notNull()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanStatusEnum,
  userLoans
});
//# sourceMappingURL=user-loans.schema.js.map
