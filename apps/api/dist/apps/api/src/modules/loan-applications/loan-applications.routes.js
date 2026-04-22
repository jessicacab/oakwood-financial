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
var loan_applications_routes_exports = {};
__export(loan_applications_routes_exports, {
  loanApplicationsRoutes: () => loanApplicationsRoutes
});
module.exports = __toCommonJS(loan_applications_routes_exports);
var import_loan_applications = require("./loan-applications.controller");
const TAG = ["Loan Applications"];
const appResponse = { type: "object", properties: { data: { $ref: "LoanApplication#" } } };
const appListResponse = { type: "object", properties: { data: { type: "array", items: { $ref: "LoanApplication#" } } } };
const idParam = { $ref: "IdParam#" };
const notFound = { $ref: "ErrorResponse#" };
const unprocessable = { $ref: "ValidationErrorResponse#" };
const unauthorized = { $ref: "ErrorResponse#" };
const appBody = {
  type: "object",
  required: ["productId", "termId", "requestedAmount"],
  properties: {
    productId: { type: "string", description: "UUID of the loan product" },
    termId: { type: "string", description: "UUID of the selected loan product term" },
    requestedAmount: { type: "number", exclusiveMinimum: 0 },
    declaredIncome: { type: "number", exclusiveMinimum: 0 },
    declaredExpenses: { type: "number", minimum: 0 },
    purpose: { type: "string", minLength: 1 }
  }
};
const updateAppBody = {
  type: "object",
  properties: appBody.properties
};
const statusBody = {
  type: "object",
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: ["DRAFT", "SUBMITTED", "IN_REVIEW", "APPROVED", "REJECTED", "CANCELLED"]
    }
  }
};
async function loanApplicationsRoutes(fastify) {
  fastify.get("/", {
    schema: {
      tags: TAG,
      summary: "List all loan applications",
      description: "Admin/officer view \u2014 returns every application.",
      security: [{ cookieAuth: [] }],
      response: {
        200: appListResponse,
        401: unauthorized
      }
    }
  }, import_loan_applications.loanApplicationsController.getAll);
  fastify.get("/my", {
    schema: {
      tags: TAG,
      summary: "List the authenticated borrower's applications",
      security: [{ cookieAuth: [] }],
      response: {
        200: appListResponse,
        401: unauthorized
      }
    }
  }, import_loan_applications.loanApplicationsController.getMine);
  fastify.get("/:id", {
    schema: {
      tags: TAG,
      summary: "Get loan application by ID",
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: appResponse,
        404: notFound
      }
    }
  }, import_loan_applications.loanApplicationsController.getById);
  fastify.post("/", {
    schema: {
      tags: TAG,
      summary: "Create a loan application",
      description: "Accepts **multipart/form-data**. Provide application fields as form fields. Attach supporting documents as file parts (field names: `document_0`, `document_1`, \u2026). For each file, add a matching `documentType_N` field (e.g. `documentType_0 = ID`).",
      security: [{ cookieAuth: [] }],
      consumes: ["multipart/form-data"],
      response: {
        201: appResponse,
        401: unauthorized,
        422: unprocessable
      }
    }
  }, import_loan_applications.loanApplicationsController.create);
  fastify.patch("/:id", {
    schema: {
      tags: TAG,
      summary: "Update a DRAFT loan application",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: updateAppBody,
      response: {
        200: appResponse,
        400: notFound,
        404: notFound,
        422: unprocessable
      }
    }
  }, import_loan_applications.loanApplicationsController.update);
  fastify.patch("/:id/status", {
    schema: {
      tags: TAG,
      summary: "Transition loan application status",
      description: "Valid transitions: DRAFT\u2192SUBMITTED|CANCELLED, SUBMITTED\u2192IN_REVIEW|CANCELLED, IN_REVIEW\u2192APPROVED|REJECTED|CANCELLED.",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: statusBody,
      response: {
        200: appResponse,
        400: notFound,
        404: notFound
      }
    }
  }, import_loan_applications.loanApplicationsController.updateStatus);
  fastify.delete("/:id", {
    schema: {
      tags: TAG,
      summary: "Delete a DRAFT loan application",
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        400: notFound,
        404: notFound
      }
    }
  }, import_loan_applications.loanApplicationsController.remove);
  fastify.get("/:id/notes", {
    schema: {
      tags: TAG,
      summary: "Get notes for a loan application",
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: { 200: { type: "object", properties: { data: { type: "array" } } }, 404: notFound }
    }
  }, import_loan_applications.loanApplicationsController.getNotes);
  fastify.post("/:id/notes", {
    schema: {
      tags: TAG,
      summary: "Add a note to a loan application",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: { type: "object", required: ["content"], properties: { content: { type: "string", minLength: 1 } } },
      response: { 201: { type: "object", properties: { data: { type: "object" } } }, 401: unauthorized, 404: notFound }
    }
  }, import_loan_applications.loanApplicationsController.addNote);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanApplicationsRoutes
});
//# sourceMappingURL=loan-applications.routes.js.map
