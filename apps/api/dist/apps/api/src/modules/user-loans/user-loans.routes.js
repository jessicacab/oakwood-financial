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
var user_loans_routes_exports = {};
__export(user_loans_routes_exports, {
  userLoansRoutes: () => userLoansRoutes
});
module.exports = __toCommonJS(user_loans_routes_exports);
var import_user_loans = require("./user-loans.controller");
const TAG = ["User Loans"];
const loanResponse = { type: "object", properties: { data: { $ref: "UserLoan#" } } };
const loanListResponse = { type: "object", properties: { data: { type: "array", items: { $ref: "UserLoan#" } } } };
const idParam = { $ref: "IdParam#" };
const notFound = { $ref: "ErrorResponse#" };
const unprocessable = { $ref: "ValidationErrorResponse#" };
const unauthorized = { $ref: "ErrorResponse#" };
const createBody = {
  type: "object",
  required: ["applicationId", "principalAmount", "termMonths", "interestRate", "originationFee"],
  properties: {
    applicationId: { type: "string", description: "ID of an APPROVED loan application" },
    principalAmount: { type: "number", exclusiveMinimum: 0 },
    currency: { type: "string", default: "USD" },
    termMonths: { type: "integer", minimum: 1 },
    interestRate: { type: "number", minimum: 0, maximum: 1 },
    apr: { type: "number", minimum: 0, maximum: 1 },
    originationFee: { type: "number", minimum: 0, maximum: 1 },
    startDate: { type: "string", format: "date-time" }
  }
};
const statusBody = {
  type: "object",
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: ["PENDING_DISBURSE", "DISBURSED", "ACTIVE", "DELINQUENT", "CLOSED", "DEFAULTED"]
    }
  }
};
const balancesBody = {
  type: "object",
  properties: {
    outstandingPrincipal: { type: "number", minimum: 0 },
    outstandingInterest: { type: "number", minimum: 0 },
    outstandingFees: { type: "number", minimum: 0 },
    nextDueDate: { type: "string", format: "date-time", nullable: true }
  }
};
async function userLoansRoutes(fastify) {
  fastify.get("/my", {
    schema: {
      tags: TAG,
      summary: "List the authenticated borrower's loans",
      security: [{ cookieAuth: [] }],
      response: {
        200: loanListResponse,
        401: unauthorized
      }
    }
  }, import_user_loans.userLoansController.getMine);
  fastify.get("/", {
    schema: {
      tags: TAG,
      summary: "List all user loans",
      description: "Admin/officer view \u2014 returns every disbursed loan.",
      security: [{ cookieAuth: [] }],
      response: {
        200: loanListResponse
      }
    }
  }, import_user_loans.userLoansController.getAll);
  fastify.get("/:id", {
    schema: {
      tags: TAG,
      summary: "Get user loan by ID",
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: loanResponse,
        404: notFound
      }
    }
  }, import_user_loans.userLoansController.getById);
  fastify.post("/", {
    schema: {
      tags: TAG,
      summary: "Disburse a new loan",
      description: "Creates a loan from an APPROVED application. The application must not already have a linked loan.",
      security: [{ cookieAuth: [] }],
      body: createBody,
      response: {
        201: loanResponse,
        400: notFound,
        422: unprocessable
      }
    }
  }, import_user_loans.userLoansController.create);
  fastify.patch("/:id/status", {
    schema: {
      tags: TAG,
      summary: "Transition loan status",
      description: "Valid transitions: PENDING_DISBURSE\u2192DISBURSED|DEFAULTED, DISBURSED\u2192ACTIVE, ACTIVE\u2192DELINQUENT|CLOSED|DEFAULTED, DELINQUENT\u2192ACTIVE|CLOSED|DEFAULTED.",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: statusBody,
      response: {
        200: loanResponse,
        400: notFound,
        404: notFound
      }
    }
  }, import_user_loans.userLoansController.updateStatus);
  fastify.patch("/:id/balances", {
    schema: {
      tags: TAG,
      summary: "Adjust outstanding balances",
      description: "Used internally by payment processing to update outstanding principal, interest, and fees.",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: balancesBody,
      response: {
        200: loanResponse,
        404: notFound,
        422: unprocessable
      }
    }
  }, import_user_loans.userLoansController.adjustBalances);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  userLoansRoutes
});
//# sourceMappingURL=user-loans.routes.js.map
