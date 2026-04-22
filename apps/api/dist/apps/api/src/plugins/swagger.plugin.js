"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var swagger_plugin_exports = {};
__export(swagger_plugin_exports, {
  default: () => swagger_plugin_default
});
module.exports = __toCommonJS(swagger_plugin_exports);
var import_fastify_plugin = __toESM(require("fastify-plugin"));
var import_swagger = __toESM(require("@fastify/swagger"));
var import_swagger_ui = __toESM(require("@fastify/swagger-ui"));
var swagger_plugin_default = (0, import_fastify_plugin.default)(async (fastify) => {
  fastify.addSchema({
    $id: "IdParam",
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string", description: "Resource UUID" }
    }
  });
  fastify.addSchema({
    $id: "ErrorResponse",
    type: "object",
    properties: {
      error: { type: "string" }
    }
  });
  fastify.addSchema({
    $id: "ValidationErrorResponse",
    type: "object",
    properties: {
      error: { type: "string", examples: ["Validation failed"] },
      issues: { type: "object", additionalProperties: true }
    }
  });
  fastify.addSchema({
    $id: "LoanProductTerm",
    type: "object",
    properties: {
      id: { type: "string" },
      productId: { type: "string" },
      termMonths: { type: "integer" },
      interestRate: { type: "string", examples: ["0.0250"] },
      isActive: { type: "boolean" },
      createdAt: { type: "string", format: "date-time" }
    }
  });
  fastify.addSchema({
    $id: "LoanProductTermInput",
    type: "object",
    required: ["termMonths", "interestRate"],
    properties: {
      termMonths: { type: "integer", minimum: 1 },
      interestRate: { type: "number", minimum: 0, maximum: 1, examples: [0.07] },
      isActive: { type: "boolean", default: true }
    }
  });
  fastify.addSchema({
    $id: "LoanProduct",
    type: "object",
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      currency: { type: "string", examples: ["USD"] },
      minAmount: { type: "string" },
      maxAmount: { type: "string" },
      originationFee: { type: "string" },
      lateFeeFixed: { type: "string" },
      lateFeeDailyRate: { type: "string" },
      gracePeriodDays: { type: "integer" },
      isActive: { type: "boolean" },
      createdAt: { type: "string", format: "date-time" },
      terms: { type: "array", items: { $ref: "LoanProductTerm#" } }
    }
  });
  fastify.addSchema({
    $id: "LoanProductInput",
    type: "object",
    required: ["name", "minAmount", "maxAmount"],
    properties: {
      name: { type: "string", minLength: 1 },
      currency: { type: "string", default: "USD" },
      minAmount: { type: "number", exclusiveMinimum: 0 },
      maxAmount: { type: "number", exclusiveMinimum: 0 },
      originationFee: { type: "number", minimum: 0, maximum: 1, default: 0 },
      lateFeeFixed: { type: "number", minimum: 0, default: 0 },
      lateFeeDailyRate: { type: "number", minimum: 0, maximum: 1, default: 0 },
      gracePeriodDays: { type: "integer", minimum: 0, default: 0 },
      isActive: { type: "boolean", default: true }
    }
  });
  fastify.addSchema({
    $id: "LoanApplication",
    type: "object",
    properties: {
      id: { type: "string" },
      userId: { type: "string" },
      userName: { type: "string" },
      applicationNumber: { type: "string", nullable: true },
      userEmail: { type: "string" },
      productId: { type: "string" },
      termId: { type: "string" },
      term: { type: "string" },
      product: { type: "string" },
      requestedAmount: { type: "string" },
      declaredIncome: { type: "string", nullable: true },
      declaredExpenses: { type: "string", nullable: true },
      purpose: { type: "string", nullable: true },
      status: {
        type: "string",
        enum: ["DRAFT", "SUBMITTED", "IN_REVIEW", "APPROVED", "REJECTED", "CANCELLED"]
      },
      submittedAt: { type: "string", format: "date-time", nullable: true },
      decidedAt: { type: "string", format: "date-time", nullable: true },
      createdAt: { type: "string", format: "date-time" }
    }
  });
  fastify.addSchema({
    $id: "UserLoan",
    type: "object",
    properties: {
      id: { type: "string" },
      loanNumber: { type: "string", nullable: true },
      userId: { type: "string" },
      userIdNumber: { type: "string", nullable: true },
      userName: { type: "string", nullable: true },
      userEmail: { type: "string", nullable: true },
      userFirstName: { type: "string", nullable: true },
      userLastName: { type: "string", nullable: true },
      userPhone: { type: "string", nullable: true },
      applicationId: { type: "string" },
      fixedMonthlyPayment: { type: "string" },
      applicationNumber: { type: "string", nullable: true },
      productId: { type: "string" },
      productName: { type: "string", nullable: true },
      principalAmount: { type: "string" },
      currency: { type: "string" },
      termMonths: { type: "integer" },
      interestRate: { type: "string" },
      apr: { type: "string", nullable: true },
      originationFee: { type: "string" },
      status: {
        type: "string",
        enum: ["PENDING_DISBURSE", "DISBURSED", "ACTIVE", "DELINQUENT", "CLOSED", "DEFAULTED"]
      },
      startDate: { type: "string", format: "date-time", nullable: true },
      disbursedAt: { type: "string", format: "date-time", nullable: true },
      closedAt: { type: "string", format: "date-time", nullable: true },
      outstandingPrincipal: { type: "string" },
      outstandingInterest: { type: "string" },
      outstandingFees: { type: "string" },
      nextDueDate: { type: "string", format: "date-time", nullable: true },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" }
    }
  });
  fastify.addSchema({
    $id: "ApplicationNote",
    type: "object",
    properties: {
      id: { type: "string" },
      applicationId: { type: "string" },
      authorId: { type: "string" },
      content: { type: "string" },
      createdAt: { type: "string", format: "date-time" },
      author: {
        type: "object",
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" }
        }
      }
    }
  });
  fastify.addSchema({
    $id: "User",
    type: "object",
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      email: { type: "string", format: "email" },
      emailVerified: { type: "boolean" },
      image: { type: "string", nullable: true },
      firstName: { type: "string" },
      lastName: { type: "string" },
      idNumber: { type: "string", nullable: true },
      phoneNumber: { type: "string", nullable: true },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
      banned: { type: "boolean" },
      banReason: { type: "string", nullable: true },
      banExpires: { type: "string", format: "date-time", nullable: true },
      comments: {
        type: "array",
        items: { $ref: "ApplicationNote#" },
        description: "Consolidated notes from all loan applications"
      }
    }
  });
  fastify.addSchema({
    $id: "DashboardStats",
    type: "object",
    properties: {
      totalUsers: { type: "integer" },
      activeApplications: { type: "integer" },
      pendingReview: { type: "integer" },
      approvedThisMonth: { type: "integer" },
      rejectedThisMonth: { type: "integer" },
      totalLoanVolume: { type: "number" }
    }
  });
  fastify.addSchema({
    $id: "DashboardRecentApplication",
    type: "object",
    properties: {
      id: { type: "string" },
      applicationNumber: { type: "string", nullable: true },
      userId: { type: "string" },
      userIdNumber: { type: "string", nullable: true },
      userName: { type: "string" },
      userEmail: { type: "string", format: "email" },
      productName: { type: "string" },
      requestedAmount: { type: "string" },
      status: {
        type: "string",
        enum: ["DRAFT", "SUBMITTED", "IN_REVIEW", "APPROVED", "REJECTED", "CANCELLED"]
      },
      submittedAt: { type: "string", format: "date-time", nullable: true },
      createdAt: { type: "string", format: "date-time" }
    }
  });
  fastify.addSchema({
    $id: "DashboardRecentUser",
    type: "object",
    properties: {
      id: { type: "string" },
      idNumber: { type: "string", nullable: true },
      firstName: { type: "string" },
      lastName: { type: "string" },
      email: { type: "string", format: "email" },
      phoneNumber: { type: "string", nullable: true },
      createdAt: { type: "string", format: "date-time" },
      status: { type: "string", enum: ["verified", "not_verified"] }
    }
  });
  await fastify.register(import_swagger.default, {
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "Loan Management API",
        description: "REST API for the Loan Management System \u2014 loan products, applications, and user loans.",
        version: "1.0.0"
      },
      components: {
        securitySchemes: {
          cookieAuth: {
            type: "apiKey",
            in: "cookie",
            name: "better-auth.session_token",
            description: "Session cookie issued by better-auth after login."
          }
        }
      },
      tags: [
        { name: "Dashboard", description: "Admin dashboard stats and recent activity" },
        { name: "Loan Products", description: "Manage available loan products" },
        { name: "Loan Applications", description: "Borrower loan applications lifecycle" },
        { name: "User Loans", description: "Disbursed user loans and balance management" },
        { name: "Auth", description: "Authentication via better-auth" }
      ]
    }
  });
  await fastify.register(import_swagger_ui.default, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true
    },
    staticCSP: true
  });
});
//# sourceMappingURL=swagger.plugin.js.map
