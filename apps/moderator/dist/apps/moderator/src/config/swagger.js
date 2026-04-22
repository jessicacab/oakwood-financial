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
var swagger_exports = {};
__export(swagger_exports, {
  swaggerSpec: () => swaggerSpec
});
module.exports = __toCommonJS(swagger_exports);
const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Loan Client API",
    description: "Client-facing API for loan application platform. All endpoints require authentication unless marked as public.",
    version: "1.0.0"
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Development server"
    }
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "better-auth.session_token",
        description: "Session cookie issued after login"
      }
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          error: { type: "string" },
          message: { type: "string" }
        }
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          email: { type: "string", format: "email" },
          firstName: { type: "string" },
          lastName: { type: "string" },
          idNumber: { type: "string", nullable: true },
          phoneNumber: { type: "string", nullable: true },
          emailVerified: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      LoanProduct: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          currency: { type: "string", example: "USD" },
          minAmount: { type: "string", description: "Minimum loan amount (decimal string)" },
          maxAmount: { type: "string", description: "Maximum loan amount (decimal string)" },
          originationFee: { type: "string", description: 'Origination fee rate, e.g. "0.02" = 2%' },
          lateFeeFixed: { type: "string", description: "Fixed late fee amount" },
          lateFeeDailyRate: { type: "string", description: "Daily late fee rate" },
          gracePeriodDays: { type: "integer", description: "Grace period in days before late fee applies" },
          isActive: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      LoanProductTerm: {
        type: "object",
        properties: {
          id: { type: "string" },
          productId: { type: "string" },
          termMonths: { type: "integer", description: "Loan duration in months" },
          interestRate: { type: "string", description: 'Monthly interest rate, e.g. "0.0250" = 2.5%' },
          isActive: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      LoanApplication: {
        type: "object",
        properties: {
          id: { type: "string" },
          productId: { type: "string" },
          requestedAmount: { type: "number" },
          status: { type: "string", enum: ["DRAFT", "SUBMITTED", "IN_REVIEW", "APPROVED", "REJECTED"] }
        }
      }
    }
  },
  paths: {
    "/api/auth/sign-in": {
      post: {
        tags: ["Authentication"],
        summary: "Sign in with email and password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 8 }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Successfully authenticated",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    user: { $ref: "#/components/schemas/User" },
                    session: {
                      type: "object",
                      properties: {
                        token: { type: "string" },
                        expiresAt: { type: "string", format: "date-time" }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            description: "Invalid credentials",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" }
              }
            }
          }
        }
      }
    },
    "/api/auth/sign-up": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "firstName", "lastName"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 8 },
                  firstName: { type: "string", minLength: 1 },
                  lastName: { type: "string", minLength: 1 },
                  idNumber: { type: "string", description: "Government-issued ID number (optional, unique)" },
                  phoneNumber: { type: "string", description: "Contact phone number (optional, unique)" }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Account created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    user: { $ref: "#/components/schemas/User" },
                    session: {
                      type: "object",
                      properties: {
                        token: { type: "string" },
                        expiresAt: { type: "string", format: "date-time" }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": { description: "Invalid input or email already exists" }
        }
      }
    },
    "/products": {
      get: {
        tags: ["Loan Products"],
        summary: "Get all available loan products",
        security: [],
        responses: {
          "200": {
            description: "List of loan products",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/LoanProduct" }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/products/{id}": {
      get: {
        tags: ["Loan Products"],
        summary: "Get a loan product by ID",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product ID" }
        ],
        responses: {
          "200": {
            description: "Loan product details",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { data: { $ref: "#/components/schemas/LoanProduct" } }
                }
              }
            }
          },
          "404": { description: "Product not found" }
        }
      }
    },
    "/products/{id}/terms": {
      get: {
        tags: ["Loan Products"],
        summary: "Get available terms for a loan product",
        description: "Returns all active term options (duration + interest rate) for the given product.",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product ID" }
        ],
        responses: {
          "200": {
            description: "List of loan product terms",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/LoanProductTerm" }
                    }
                  }
                }
              }
            }
          },
          "404": { description: "Product not found" }
        }
      }
    },
    "/applications": {
      get: {
        tags: ["Loan Applications"],
        summary: "Get all my loan applications",
        description: "Returns all loan applications for the authenticated user",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "List of user loan applications",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/LoanApplication" }
                    }
                  }
                }
              }
            }
          },
          "401": { description: "Unauthorized" }
        }
      },
      post: {
        tags: ["Loan Applications"],
        summary: "Submit a new loan application",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["productId", "requestedAmount"],
                properties: {
                  productId: { type: "string" },
                  termId: { type: "string" },
                  requestedAmount: { type: "number" },
                  declaredIncome: { type: "number" },
                  purpose: { type: "string" },
                  documents: {
                    type: "array",
                    items: { type: "string", format: "binary" }
                  }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Application created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { $ref: "#/components/schemas/LoanApplication" }
                  }
                }
              }
            }
          },
          "401": { description: "Unauthorized" },
          "422": { description: "Validation error" }
        }
      }
    },
    "/applications/my": {
      get: {
        tags: ["Loan Applications"],
        summary: "Get my loan applications",
        description: "Returns all loan applications for the authenticated user",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "List of user loan applications"
          },
          "401": { description: "Unauthorized" }
        }
      }
    },
    "/applications/{id}": {
      get: {
        tags: ["Loan Applications"],
        summary: "Get loan application details",
        description: "Get detailed information about a specific loan application",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Application ID"
          }
        ],
        responses: {
          "200": {
            description: "Application details",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { $ref: "#/components/schemas/LoanApplication" }
                  }
                }
              }
            }
          },
          "401": { description: "Unauthorized" },
          "404": { description: "Application not found" }
        }
      }
    },
    "/my-loans": {
      get: {
        tags: ["Loans"],
        summary: "Get my active loans",
        description: "Returns all loans for the authenticated user",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "List of user loans",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "string" },
                          principalAmount: { type: "string" },
                          status: { type: "string" },
                          startDate: { type: "string", format: "date-time" },
                          outstandingPrincipal: { type: "string" },
                          outstandingInterest: { type: "string" },
                          nextDueDate: { type: "string", format: "date-time" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": { description: "Unauthorized" }
        }
      }
    },
    "/my-loans/{id}": {
      get: {
        tags: ["Loans"],
        summary: "Get loan details",
        description: "Get detailed information about a specific loan including payment history",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Loan ID"
          }
        ],
        responses: {
          "200": {
            description: "Loan details",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        userId: { type: "string" },
                        applicationId: { type: "string" },
                        productId: { type: "string" },
                        principalAmount: { type: "string" },
                        termMonths: { type: "number" },
                        interestRate: { type: "string" },
                        status: { type: "string" },
                        startDate: { type: "string", format: "date-time" },
                        outstandingPrincipal: { type: "string" },
                        outstandingInterest: { type: "string" },
                        outstandingFees: { type: "string" },
                        nextDueDate: { type: "string", format: "date-time" }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": { description: "Unauthorized" },
          "404": { description: "Loan not found" }
        }
      }
    },
    "/schedule/{loanId}": {
      get: {
        tags: ["Payment Schedule"],
        summary: "Get repayment schedule for a loan",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "loanId", in: "path", required: true, schema: { type: "string" }, description: "Loan ID" }
        ],
        responses: {
          "200": {
            description: "List of installments for the loan",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "string" },
                          dueDate: { type: "string", format: "date-time" },
                          principalAmount: { type: "string" },
                          interestAmount: { type: "string" },
                          totalAmount: { type: "string" },
                          status: { type: "string", enum: ["PENDING", "PAID", "OVERDUE", "PARTIAL"] },
                          paidAt: { type: "string", format: "date-time", nullable: true }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": { description: "Unauthorized" },
          "404": { description: "Loan not found" }
        }
      }
    },
    "/payments": {
      post: {
        tags: ["Payments"],
        summary: "Make a payment on a loan",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["loanId", "amount"],
                properties: {
                  loanId: { type: "string" },
                  amount: { type: "number" }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Payment processed" },
          "401": { description: "Unauthorized" },
          "400": { description: "Invalid payment" }
        }
      }
    }
  },
  tags: [
    { name: "Authentication", description: "User authentication endpoints" },
    { name: "Loan Products", description: "Browse available loan products" },
    { name: "Loan Applications", description: "Submit and manage loan applications" },
    { name: "Loans", description: "View active loans" },
    { name: "Installments", description: "View payment schedule" },
    { name: "Payments", description: "Make loan payments" }
  ]
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  swaggerSpec
});
//# sourceMappingURL=swagger.js.map
