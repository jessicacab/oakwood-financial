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
var loan_installments_schema_exports = {};
__export(loan_installments_schema_exports, {
  installmentStatusEnum: () => installmentStatusEnum,
  loanInstallments: () => loanInstallments
});
module.exports = __toCommonJS(loan_installments_schema_exports);
var import_pg_core = require("drizzle-orm/pg-core");
var import_user_loans = require("./user-loans.schema");
const installmentStatusEnum = (0, import_pg_core.pgEnum)("installment_status", [
  "UPCOMING",
  "DUE",
  "PARTIAL",
  "PAID",
  "LATE",
  "WAIVED"
]);
const loanInstallments = (0, import_pg_core.pgTable)("loan_installments", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  loanId: (0, import_pg_core.text)("loan_id").notNull().references(() => import_user_loans.userLoans.id, { onDelete: "cascade" }),
  installmentNumber: (0, import_pg_core.integer)("installment_number").notNull(),
  dueDate: (0, import_pg_core.timestamp)("due_date").notNull(),
  principalDue: (0, import_pg_core.numeric)("principal_due", { precision: 15, scale: 2 }).notNull(),
  interestDue: (0, import_pg_core.numeric)("interest_due", { precision: 15, scale: 2 }).notNull(),
  // TODO: feesDue will be populated per-installment when late-fee / origination-fee
  //       per-installment logic is implemented. Currently always 0.
  feesDue: (0, import_pg_core.numeric)("fees_due", { precision: 15, scale: 2 }).notNull().default("0"),
  totalDue: (0, import_pg_core.numeric)("total_due", { precision: 15, scale: 2 }).notNull(),
  principalPaid: (0, import_pg_core.numeric)("principal_paid", { precision: 15, scale: 2 }).notNull().default("0"),
  interestPaid: (0, import_pg_core.numeric)("interest_paid", { precision: 15, scale: 2 }).notNull().default("0"),
  feesPaid: (0, import_pg_core.numeric)("fees_paid", { precision: 15, scale: 2 }).notNull().default("0"),
  totalPaid: (0, import_pg_core.numeric)("total_paid", { precision: 15, scale: 2 }).notNull().default("0"),
  status: installmentStatusEnum("status").notNull().default("UPCOMING"),
  paidAt: (0, import_pg_core.timestamp)("paid_at"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  installmentStatusEnum,
  loanInstallments
});
//# sourceMappingURL=loan-installments.schema.js.map
