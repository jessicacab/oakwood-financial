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
var private_exports = {};
__export(private_exports, {
  privateRoutes: () => privateRoutes
});
module.exports = __toCommonJS(private_exports);
var import_users = require("../../modules/users/users.routes");
var import_loan_products = require("../../modules/loan-products/loan-products.routes");
var import_loan_applications = require("../../modules/loan-applications/loan-applications.routes");
var import_user_loans = require("../../modules/user-loans/user-loans.routes");
var import_installments = require("../../modules/installments/installments.routes");
var import_payments = require("../../modules/payments/payments.routes");
var import_dashboard = require("../../modules/dashboard/dashboard.routes");
var import_session = require("../../lib/session");
async function privateRoutes(fastify) {
  fastify.addHook("preHandler", import_session.requireAdminAuth);
  fastify.register(import_users.usersRoutes, { prefix: "/users" });
  fastify.register(import_loan_products.loanProductsRoutes, { prefix: "/loan-products" });
  fastify.register(import_loan_applications.loanApplicationsRoutes, { prefix: "/loan-applications" });
  fastify.register(import_user_loans.userLoansRoutes, { prefix: "/user-loans" });
  fastify.register(import_installments.installmentsRoutes, { prefix: "/installments" });
  fastify.register(import_payments.paymentsRoutes, { prefix: "/payments" });
  fastify.register(import_dashboard.dashboardRoutes, { prefix: "/dashboard" });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  privateRoutes
});
//# sourceMappingURL=index.js.map
