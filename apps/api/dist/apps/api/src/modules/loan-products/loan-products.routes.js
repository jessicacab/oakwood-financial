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
var loan_products_routes_exports = {};
__export(loan_products_routes_exports, {
  loanProductsRoutes: () => loanProductsRoutes
});
module.exports = __toCommonJS(loan_products_routes_exports);
var import_loan_products = require("./loan-products.controller");
const TAG = ["Loan Products"];
const productResponse = { type: "object", properties: { data: { $ref: "LoanProduct#" } } };
const productListResponse = { type: "object", properties: { data: { type: "array", items: { $ref: "LoanProduct#" } } } };
const termResponse = { type: "object", properties: { data: { $ref: "LoanProductTerm#" } } };
const termListResponse = { type: "object", properties: { data: { type: "array", items: { $ref: "LoanProductTerm#" } } } };
const idParam = { $ref: "IdParam#" };
const notFound = { $ref: "ErrorResponse#" };
const unprocessable = { $ref: "ValidationErrorResponse#" };
async function loanProductsRoutes(fastify) {
  fastify.get("/options", {
    schema: {
      tags: TAG,
      summary: "List active loan products (dropdown)",
      description: "Returns only active loan products for use in select/dropdown components.",
      response: {
        200: productListResponse
      }
    }
  }, import_loan_products.loanProductsController.getOptions);
  fastify.get("/", {
    schema: {
      tags: TAG,
      summary: "List all loan products",
      response: {
        200: productListResponse
      }
    }
  }, import_loan_products.loanProductsController.getAll);
  fastify.get("/:id", {
    schema: {
      tags: TAG,
      summary: "Get loan product by ID",
      params: idParam,
      response: {
        200: productResponse,
        404: notFound
      }
    }
  }, import_loan_products.loanProductsController.getById);
  fastify.post("/", {
    schema: {
      tags: TAG,
      summary: "Create a new loan product",
      security: [{ cookieAuth: [] }],
      body: { $ref: "LoanProductInput#" },
      response: {
        201: productResponse,
        422: unprocessable
      }
    }
  }, import_loan_products.loanProductsController.create);
  fastify.patch("/:id", {
    schema: {
      tags: TAG,
      summary: "Update a loan product",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: { $ref: "LoanProductInput#" },
      response: {
        200: productResponse,
        404: notFound,
        422: unprocessable
      }
    }
  }, import_loan_products.loanProductsController.update);
  fastify.delete("/:id", {
    schema: {
      tags: TAG,
      summary: "Delete a loan product",
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        404: notFound
      }
    }
  }, import_loan_products.loanProductsController.remove);
  fastify.get("/:id/terms", {
    schema: {
      tags: TAG,
      summary: "List terms for a product",
      params: idParam,
      response: { 200: termListResponse, 404: notFound }
    }
  }, import_loan_products.loanProductsController.getTerms);
  fastify.post("/:id/terms", {
    schema: {
      tags: TAG,
      summary: "Add a term to a product",
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: { $ref: "LoanProductTermInput#" },
      response: { 201: termResponse, 404: notFound, 422: unprocessable }
    }
  }, import_loan_products.loanProductsController.addTerm);
  fastify.patch("/:id/terms/:termId", {
    schema: {
      tags: TAG,
      summary: "Update a product term",
      security: [{ cookieAuth: [] }],
      response: { 200: termResponse, 404: notFound, 422: unprocessable }
    }
  }, import_loan_products.loanProductsController.updateTerm);
  fastify.delete("/:id/terms/:termId", {
    schema: {
      tags: TAG,
      summary: "Delete a product term",
      security: [{ cookieAuth: [] }],
      response: { 204: {}, 404: notFound }
    }
  }, import_loan_products.loanProductsController.removeTerm);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanProductsRoutes
});
//# sourceMappingURL=loan-products.routes.js.map
