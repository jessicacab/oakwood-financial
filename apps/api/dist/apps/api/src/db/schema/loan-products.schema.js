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
var loan_products_schema_exports = {};
__export(loan_products_schema_exports, {
  loanProductTerms: () => loanProductTerms,
  loanProducts: () => loanProducts
});
module.exports = __toCommonJS(loan_products_schema_exports);
var import_pg_core = require("drizzle-orm/pg-core");
const loanProducts = (0, import_pg_core.pgTable)("loan_products", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: (0, import_pg_core.text)("name").notNull(),
  currency: (0, import_pg_core.text)("currency").notNull().default("USD"),
  minAmount: (0, import_pg_core.numeric)("min_amount", { precision: 15, scale: 2 }).notNull(),
  maxAmount: (0, import_pg_core.numeric)("max_amount", { precision: 15, scale: 2 }).notNull(),
  originationFee: (0, import_pg_core.numeric)("origination_fee", { precision: 6, scale: 4 }).notNull().default("0"),
  lateFeeFixed: (0, import_pg_core.numeric)("late_fee_fixed", { precision: 15, scale: 2 }).notNull().default("0"),
  lateFeeDailyRate: (0, import_pg_core.numeric)("late_fee_daily_rate", { precision: 6, scale: 4 }).notNull().default("0"),
  gracePeriodDays: (0, import_pg_core.integer)("grace_period_days").notNull().default(0),
  isActive: (0, import_pg_core.boolean)("is_active").notNull().default(true),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
const loanProductTerms = (0, import_pg_core.pgTable)("loan_product_terms", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  productId: (0, import_pg_core.text)("product_id").notNull().references(() => loanProducts.id, { onDelete: "cascade" }),
  termMonths: (0, import_pg_core.integer)("term_months").notNull(),
  // e.g. 12, 24, 36
  interestRate: (0, import_pg_core.numeric)("interest_rate", { precision: 6, scale: 4 }).notNull(),
  // monthly rate e.g. 0.0250 = 2.5%
  isActive: (0, import_pg_core.boolean)("is_active").notNull().default(true),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanProductTerms,
  loanProducts
});
//# sourceMappingURL=loan-products.schema.js.map
