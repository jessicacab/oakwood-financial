export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Loan Client API',
    description: 'Client-facing API for loan application platform. All endpoints require authentication unless marked as public.',
    version: '1.0.0',
  },
  servers: [
    {
      url: 'http://localhost:3001',
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'better-auth.session_token',
        description: 'Session cookie issued after login',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string', format: 'email' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          idNumber: { type: 'string', nullable: true },
          phoneNumber: { type: 'string', nullable: true },
          emailVerified: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      LoanProduct: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          currency: { type: 'string', example: 'USD' },
          minAmount: { type: 'string', description: 'Minimum loan amount (decimal string)' },
          maxAmount: { type: 'string', description: 'Maximum loan amount (decimal string)' },
          originationFee: { type: 'string', description: 'Origination fee rate, e.g. "0.02" = 2%' },
          lateFeeFixed: { type: 'string', description: 'Fixed late fee amount' },
          lateFeeDailyRate: { type: 'string', description: 'Daily late fee rate' },
          gracePeriodDays: { type: 'integer', description: 'Grace period in days before late fee applies' },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      LoanProductTerm: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          productId: { type: 'string' },
          termMonths: { type: 'integer', description: 'Loan duration in months' },
          interestRate: { type: 'string', description: 'Monthly interest rate, e.g. "0.0250" = 2.5%' },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      LoanApplication: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          applicationNumber: { type: 'string', nullable: true },
          productId: { type: 'string' },
          termId: { type: 'string' },
          requestedAmount: { type: 'string' },
          declaredIncome: { type: 'string', nullable: true },
          purpose: { type: 'string', nullable: true },
          status: { type: 'string', enum: ['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED'] },
          submittedAt: { type: 'string', format: 'date-time', nullable: true },
          decidedAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      LoanDocument: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          applicationId: { type: 'string', nullable: true },
          loanId: { type: 'string', nullable: true },
          type: { type: 'string', enum: ['ID', 'PROOF_OF_ADDRESS', 'BANK_STATEMENT', 'CONTRACT', 'OTHER'] },
          fileName: { type: 'string' },
          mimeType: { type: 'string' },
          sizeBytes: { type: 'integer' },
          status: { type: 'string', enum: ['UPLOADED', 'VERIFIED', 'REJECTED'] },
          uploadedBy: { type: 'string' },
          uploadedAt: { type: 'string', format: 'date-time' },
          signedUrl: { type: 'string', nullable: true, description: 'Pre-signed S3 URL (1-hour expiry)' },
        },
      },
      CheckDiscountingRequest: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          requestNumber: { type: 'string' },
          userId: { type: 'string' },
          status: { type: 'string', enum: ['PENDING', 'IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER', 'LIMIT_EXCEEDED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'] },
          checkAmount: { type: 'string' },
          currency: { type: 'string', example: 'ILS' },
          checkDate: { type: 'string', format: 'date' },
          checkNumber: { type: 'string' },
          checkType: { type: 'string', enum: ['PERSONAL', 'BUSINESS'] },
          issuerName: { type: 'string' },
          bankName: { type: 'string' },
          additionalNotes: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          resolvedAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      CheckDiscountingDocument: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          requestId: { type: 'string' },
          documentType: { type: 'string' },
          status: { type: 'string', enum: ['UPLOADED', 'VERIFIED', 'REJECTED'] },
          fileName: { type: 'string' },
          mimeType: { type: 'string' },
          sizeBytes: { type: 'integer' },
          rejectionReason: { type: 'string', nullable: true },
          uploadedAt: { type: 'string', format: 'date-time' },
          signedUrl: { type: 'string', nullable: true, description: 'Pre-signed S3 URL (1-hour expiry) for viewing the document' },
        },
      },
      CheckDiscountingNote: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          requestId: { type: 'string' },
          authorName: { type: 'string' },
          content: { type: 'string' },
          visibility: { type: 'string', enum: ['INTERNAL', 'CUSTOMER'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      CheckDiscountingLimitSnapshot: {
        type: 'object',
        properties: {
          maxLimit: { type: 'number' },
          usedAmount: { type: 'number' },
          available: { type: 'number' },
          isBlocked: { type: 'boolean' },
          blockedReason: { type: 'string', nullable: true },
          currency: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/auth/sign-in': {
      post: {
        tags: ['Authentication'],
        summary: 'Sign in with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Successfully authenticated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/User' },
                    session: { 
                      type: 'object',
                      properties: {
                        token: { type: 'string' },
                        expiresAt: { type: 'string', format: 'date-time' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },
    '/api/auth/sign-up': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'firstName', 'lastName'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  firstName: { type: 'string', minLength: 1 },
                  lastName: { type: 'string', minLength: 1 },
                  idNumber: { type: 'string', description: 'Government-issued ID number (optional, unique)' },
                  phoneNumber: { type: 'string', description: 'Contact phone number (optional, unique)' },
                },
              },
            },
          },
        },
        responses: {
          '201': { 
            description: 'Account created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/User' },
                    session: { 
                      type: 'object',
                      properties: {
                        token: { type: 'string' },
                        expiresAt: { type: 'string', format: 'date-time' },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': { description: 'Invalid input or email already exists' },
        },
      },
    },
    '/check-discounting': {
      get: {
        tags: ['Check Discounting'],
        summary: 'List my check discounting requests',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'List of check discounting requests',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/CheckDiscountingRequest' } },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Check Discounting'],
        summary: 'Submit a check discounting request',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['checkAmount', 'checkDate', 'checkNumber', 'checkType', 'issuerName', 'bankName'],
                properties: {
                  checkAmount: { type: 'number' },
                  checkDate: { type: 'string', format: 'date' },
                  checkNumber: { type: 'string' },
                  checkType: { type: 'string', enum: ['PERSONAL', 'BUSINESS'] },
                  issuerName: { type: 'string' },
                  bankName: { type: 'string' },
                  currency: { type: 'string', example: 'ILS' },
                  additionalNotes: { type: 'string' },
                  documentType: { type: 'string', example: 'CHECK_SCAN' },
                  file: { type: 'string', format: 'binary', description: 'Optional check scan file' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Request submitted',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/CheckDiscountingRequest' } },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Account blocked from check discounting' },
          '422': { description: 'Validation error' },
        },
      },
    },
    '/check-discounting/limit': {
      get: {
        tags: ['Check Discounting'],
        summary: 'Get my check discounting limit',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'Limit snapshot',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/CheckDiscountingLimitSnapshot' } },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/check-discounting/notifications': {
      get: {
        tags: ['Check Discounting'],
        summary: 'Get my notifications',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': { description: 'List of notifications' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/check-discounting/notifications/{id}/read': {
      patch: {
        tags: ['Check Discounting'],
        summary: 'Mark a notification as read',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '204': { description: 'Marked as read' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/check-discounting/{id}': {
      get: {
        tags: ['Check Discounting'],
        summary: 'Get a check discounting request by ID',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Request details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/CheckDiscountingRequest' } },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Not found' },
        },
      },
    },
    '/check-discounting/{id}/cancel': {
      patch: {
        tags: ['Check Discounting'],
        summary: 'Cancel a check discounting request',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Cancelled request',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/CheckDiscountingRequest' } },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Not found' },
        },
      },
    },
    '/check-discounting/{id}/notes': {
      get: {
        tags: ['Check Discounting'],
        summary: 'Get customer-visible notes for a request',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'List of notes',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/CheckDiscountingNote' } },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/check-discounting/{id}/documents': {
      get: {
        tags: ['Check Discounting'],
        summary: 'List documents for my check discounting request',
        description: 'Returns all uploaded documents for the request. Each document includes a pre-signed S3 URL (1-hour expiry) for direct viewing/download.',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'List of documents with signed URLs',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/CheckDiscountingDocument' } },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Request belongs to another user' },
          '404': { description: 'Request not found' },
        },
      },
      post: {
        tags: ['Check Discounting'],
        summary: 'Upload a document for a check discounting request',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file', 'documentType'],
                properties: {
                  documentType: { type: 'string', example: 'OTHER' },
                  file: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Document uploaded',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/CheckDiscountingDocument' } },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Request not found' },
        },
      },
    },
    '/products': {
      get: {
        tags: ['Loan Products'],
        summary: 'Get all available loan products',
        security: [],
        responses: {
          '200': {
            description: 'List of loan products',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/LoanProduct' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Loan Products'],
        summary: 'Get a loan product by ID',
        security: [],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Product ID' },
        ],
        responses: {
          '200': {
            description: 'Loan product details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/LoanProduct' } },
                },
              },
            },
          },
          '404': { description: 'Product not found' },
        },
      },
    },
    '/products/{id}/terms': {
      get: {
        tags: ['Loan Products'],
        summary: 'Get available terms for a loan product',
        description: 'Returns all active term options (duration + interest rate) for the given product.',
        security: [],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Product ID' },
        ],
        responses: {
          '200': {
            description: 'List of loan product terms',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/LoanProductTerm' },
                    },
                  },
                },
              },
            },
          },
          '404': { description: 'Product not found' },
        },
      },
    },
    '/applications': {
      get: {
        tags: ['Loan Applications'],
        summary: 'Get all my loan applications',
        description: 'Returns all loan applications for the authenticated user',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'List of user loan applications',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/LoanApplication' },
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Loan Applications'],
        summary: 'Submit a new loan application',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['productId', 'requestedAmount'],
                properties: {
                  productId: { type: 'string' },
                  termId: { type: 'string' },
                  requestedAmount: { type: 'number' },
                  declaredIncome: { type: 'number' },
                  purpose: { type: 'string' },
                  'documentType_0': { type: 'string', enum: ['ID', 'PROOF_OF_ADDRESS', 'BANK_STATEMENT', 'CONTRACT', 'OTHER'], description: 'Type for first document. Add documentType_1, documentType_2, … for each additional file.' },
                  documents: { type: 'array', items: { type: 'string', format: 'binary' }, description: 'One or more supporting files. Each file uses the corresponding documentType_N field.' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Application created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/LoanApplication' },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '422': { description: 'Validation error' },
        },
      },
    },
    '/applications/my': {
      get: {
        tags: ['Loan Applications'],
        summary: 'Get my loan applications',
        description: 'Returns all loan applications for the authenticated user',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'List of user loan applications',
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/applications/{id}': {
      get: {
        tags: ['Loan Applications'],
        summary: 'Get loan application details',
        description: 'Get detailed information about a specific loan application',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Application ID',
          },
        ],
        responses: {
          '200': {
            description: 'Application details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/LoanApplication' },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Application not found' },
        },
      },
    },
    '/applications/{id}/documents': {
      get: {
        tags: ['Loan Applications'],
        summary: 'List documents for a loan application',
        description: 'Returns all uploaded documents with pre-signed S3 URLs (1-hour expiry) for viewing.',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Application ID' },
        ],
        responses: {
          '200': {
            description: 'List of documents with signed URLs',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { type: 'array', items: { $ref: '#/components/schemas/LoanDocument' } },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Application belongs to another user' },
          '404': { description: 'Application not found' },
        },
      },
      post: {
        tags: ['Loan Applications'],
        summary: 'Upload a document to a loan application',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Application ID' },
        ],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: {
                  documentType: {
                    type: 'string',
                    enum: ['ID', 'PROOF_OF_ADDRESS', 'BANK_STATEMENT', 'CONTRACT', 'OTHER'],
                    default: 'OTHER',
                  },
                  file: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Document uploaded',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { data: { $ref: '#/components/schemas/LoanDocument' } },
                },
              },
            },
          },
          '400': { description: 'No file provided' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Application belongs to another user' },
          '404': { description: 'Application not found' },
        },
      },
    },
    '/my-loans': {
      get: {
        tags: ['Loans'],
        summary: 'Get my active loans',
        description: 'Returns all loans for the authenticated user',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'List of user loans',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          id: { type: 'string' },
                          principalAmount: { type: 'string' },
                          status: { type: 'string' },
                          startDate: { type: 'string', format: 'date-time' },
                          outstandingPrincipal: { type: 'string' },
                          outstandingInterest: { type: 'string' },
                          nextDueDate: { type: 'string', format: 'date-time' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/my-loans/{id}': {
      get: {
        tags: ['Loans'],
        summary: 'Get loan details',
        description: 'Get detailed information about a specific loan including payment history',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Loan ID',
          },
        ],
        responses: {
          '200': {
            description: 'Loan details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        userId: { type: 'string' },
                        applicationId: { type: 'string' },
                        productId: { type: 'string' },
                        principalAmount: { type: 'string' },
                        termMonths: { type: 'number' },
                        interestRate: { type: 'string' },
                        status: { type: 'string' },
                        startDate: { type: 'string', format: 'date-time' },
                        outstandingPrincipal: { type: 'string' },
                        outstandingInterest: { type: 'string' },
                        outstandingFees: { type: 'string' },
                        nextDueDate: { type: 'string', format: 'date-time' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Loan not found' },
        },
      },
    },
    '/schedule/{loanId}': {
      get: {
        tags: ['Payment Schedule'],
        summary: 'Get repayment schedule for a loan',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'loanId', in: 'path', required: true, schema: { type: 'string' }, description: 'Loan ID' },
        ],
        responses: {
          '200': {
            description: 'List of installments for the loan',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          id: { type: 'string' },
                          dueDate: { type: 'string', format: 'date-time' },
                          principalAmount: { type: 'string' },
                          interestAmount: { type: 'string' },
                          totalAmount: { type: 'string' },
                          status: { type: 'string', enum: ['PENDING', 'PAID', 'OVERDUE', 'PARTIAL'] },
                          paidAt: { type: 'string', format: 'date-time', nullable: true },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Loan not found' },
        },
      },
    },
    '/payments': {
      post: {
        tags: ['Payments'],
        summary: 'Make a payment on a loan',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['loanId', 'amount'],
                properties: {
                  loanId: { type: 'string' },
                  amount: { type: 'number' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Payment processed' },
          '401': { description: 'Unauthorized' },
          '400': { description: 'Invalid payment' },
        },
      },
    },
  },
  tags: [
    { name: 'Authentication', description: 'User authentication endpoints' },
    { name: 'Loan Products', description: 'Browse available loan products' },
    { name: 'Loan Applications', description: 'Submit and manage loan applications' },
    { name: 'Loans', description: 'View active loans' },
    { name: 'Installments', description: 'View payment schedule' },
    { name: 'Payments', description: 'Make loan payments' },
    { name: 'Check Discounting', description: 'Submit and manage check discounting requests' },
  ],
};
