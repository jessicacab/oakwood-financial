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
var installments_routes_exports = {};
__export(installments_routes_exports, {
  installmentsRoutes: () => installmentsRoutes
});
module.exports = __toCommonJS(installments_routes_exports);
var import_installments = require("./installments.controller");
const TAG = ["Installments"];
const installmentItem = {
  type: "object",
  properties: {
    id: { type: "string" },
    loanId: { type: "string" },
    installmentNumber: { type: "integer" },
    dueDate: { type: "string", format: "date-time" },
    principalDue: { type: "string" },
    interestDue: { type: "string" },
    feesDue: { type: "string" },
    totalDue: { type: "string" },
    principalPaid: { type: "string" },
    interestPaid: { type: "string" },
    feesPaid: { type: "string" },
    totalPaid: { type: "string" },
    status: {
      type: "string",
      enum: ["UPCOMING", "DUE", "PARTIAL", "PAID", "LATE", "WAIVED"]
    },
    paidAt: { type: "string", format: "date-time", nullable: true },
    createdAt: { type: "string", format: "date-time" }
  }
};
const listResponse = {
  type: "object",
  properties: { data: { type: "array", items: installmentItem } }
};
const loanIdParam = {
  type: "object",
  required: ["loanId"],
  properties: { loanId: { type: "string" } }
};
const notFound = { $ref: "ErrorResponse#" };
const unauthorized = { $ref: "ErrorResponse#" };
async function installmentsRoutes(fastify) {
  fastify.get("/loan/:loanId", {
    schema: {
      tags: TAG,
      summary: "List installment schedule for a loan",
      description: "Returns all installments for a given loan ordered by installment number.",
      security: [{ cookieAuth: [] }],
      params: loanIdParam,
      response: {
        200: listResponse,
        404: notFound
      }
    }
  }, import_installments.installmentsController.getByLoan);
  fastify.get("/my/loan/:loanId", {
    schema: {
      tags: TAG,
      summary: "List the authenticated borrower's installments for a loan",
      security: [{ cookieAuth: [] }],
      params: loanIdParam,
      response: {
        200: listResponse,
        401: unauthorized,
        404: notFound
      }
    }
  }, import_installments.installmentsController.getByLoanForUser);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  installmentsRoutes
});
//# sourceMappingURL=installments.routes.js.map
