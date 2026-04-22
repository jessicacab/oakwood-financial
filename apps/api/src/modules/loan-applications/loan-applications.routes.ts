import type { FastifyInstance } from 'fastify';
import { loanApplicationsController } from './loan-applications.controller';

const TAG = ['Loan Applications'];

const appResponse = { type: 'object', properties: { data: { $ref: 'LoanApplication#' } } };
const appListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'LoanApplication#' } } } };
const idParam = { $ref: 'IdParam#' };
const notFound = { $ref: 'ErrorResponse#' };
const unprocessable = { $ref: 'ValidationErrorResponse#' };
const unauthorized = { $ref: 'ErrorResponse#' };

const appBody = {
  type: 'object',
  required: ['productId', 'termId', 'requestedAmount'],
  properties: {
    productId: { type: 'string', description: 'UUID of the loan product' },
    termId: { type: 'string', description: 'UUID of the selected loan product term' },
    requestedAmount: { type: 'number', exclusiveMinimum: 0 },
    declaredIncome: { type: 'number', exclusiveMinimum: 0 },
    declaredExpenses: { type: 'number', minimum: 0 },
    purpose: { type: 'string', minLength: 1 },
  },
};

const updateAppBody = {
  type: 'object',
  properties: appBody.properties,
};

const statusBody = {
  type: 'object',
  required: ['status'],
  properties: {
    status: {
      type: 'string',
      enum: ['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED'],
    },
  },
};

export async function loanApplicationsRoutes(fastify: FastifyInstance, opts: { isPrivate?: boolean } = {}) {
  // GET /api/loan-applications  – all (admin/officer)
  fastify.get('/', {
    schema: {
      tags: TAG,
      summary: 'List all loan applications',
      description: 'Admin/officer view — returns every application.',
      security: [{ cookieAuth: [] }],
      response: {
        200: appListResponse,
        401: unauthorized,
      },
    },
  }, loanApplicationsController.getAll);

  // GET /api/loan-applications/my  – borrower's own applications
  fastify.get('/my', {
    schema: {
      tags: TAG,
      summary: "List the authenticated borrower's applications",
      security: [{ cookieAuth: [] }],
      response: {
        200: appListResponse,
        401: unauthorized,
      },
    },
  }, loanApplicationsController.getMine);

  // GET /api/loan-applications/:id
  fastify.get('/:id', {
    schema: {
      tags: TAG,
      summary: 'Get loan application by ID',
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: appResponse,
        404: notFound,
      },
    },
  }, loanApplicationsController.getById);

  // POST /api/loan-applications  – multipart/form-data (fields + files)
  fastify.post('/', {
    schema: {
      tags: TAG,
      summary: 'Create a loan application',
      description:
        'Accepts **multipart/form-data**. Provide application fields as form fields. ' +
        'Attach supporting documents as file parts (field names: `document_0`, `document_1`, …). ' +
        'For each file, add a matching `documentType_N` field (e.g. `documentType_0 = ID`).',
      security: [{ cookieAuth: [] }],
      consumes: ['multipart/form-data'],
      response: {
        201: appResponse,
        401: unauthorized,
        422: unprocessable,
      },
    },
  }, loanApplicationsController.create);

  // PATCH /api/loan-applications/:id  – edit fields (DRAFT only)
  fastify.patch('/:id', {
    schema: {
      tags: TAG,
      summary: 'Update a DRAFT loan application',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: updateAppBody,
      response: {
        200: appResponse,
        400: notFound,
        404: notFound,
        422: unprocessable,
      },
    },
  }, loanApplicationsController.update);

  // PATCH /api/loan-applications/:id/status  – transition status
  fastify.patch('/:id/status', {
    schema: {
      tags: TAG,
      summary: 'Transition loan application status',
      description: 'Valid transitions: DRAFT→SUBMITTED|CANCELLED, SUBMITTED→IN_REVIEW|CANCELLED, IN_REVIEW→APPROVED|REJECTED|CANCELLED.',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: statusBody,
      response: {
        200: appResponse,
        400: notFound,
        404: notFound,
      },
    },
  }, loanApplicationsController.updateStatus);

  // DELETE /api/loan-applications/:id  – DRAFT only
  fastify.delete('/:id', {
    schema: {
      tags: TAG,
      summary: 'Delete a DRAFT loan application',
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: { type: 'object', properties: { message: { type: 'string' } } },
        400: notFound,
        404: notFound,
      },
    },
  }, loanApplicationsController.remove);

  // GET /api/loan-applications/:id/documents
  fastify.get('/:id/documents', {
    schema: {
      tags: TAG,
      summary: 'List documents for a loan application (with signed URLs)',
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: { type: 'object', properties: { data: { type: 'array', items: { $ref: 'LoanDocument#' } } } },
        401: unauthorized,
        403: notFound,
        404: notFound,
      },
    },
  }, opts.isPrivate ? loanApplicationsController.getDocuments : loanApplicationsController.getMyDocuments);

  // POST /api/loan-applications/:id/documents
  fastify.post('/:id/documents', {
    schema: {
      tags: TAG,
      summary: 'Upload a document to an existing loan application',
      description: 'Accepts multipart/form-data. Send `documentType` field then the file.',
      security: [{ cookieAuth: [] }],
      consumes: ['multipart/form-data'],
      params: idParam,
      response: {
        201: { type: 'object', properties: { data: { $ref: 'LoanDocument#' } } },
        400: notFound,
        401: unauthorized,
        403: notFound,
        404: notFound,
      },
    },
  }, loanApplicationsController.uploadDocument);

  const noteItem = {
    type: 'object',
    properties: {
      id: { type: 'string' },
      applicationId: { type: 'string' },
      authorId: { type: 'string' },
      content: { type: 'string' },
      visibility: { type: 'string', enum: ['INTERNAL', 'CUSTOMER'] },
      createdAt: { type: 'string' },
      author: { type: 'object', nullable: true, properties: { name: { type: 'string' }, email: { type: 'string' } } },
    },
  };

  // GET /api/loan-applications/:id/notes
  fastify.get('/:id/notes', {
    schema: {
      tags: TAG,
      summary: 'Get notes for a loan application',
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: { 200: { type: 'object', properties: { data: { type: 'array', items: noteItem } } }, 404: notFound },
    },
  }, opts.isPrivate ? loanApplicationsController.getNotes : loanApplicationsController.getClientNotes);

  // POST /api/loan-applications/:id/notes
  fastify.post('/:id/notes', {
    schema: {
      tags: TAG,
      summary: 'Add a note to a loan application',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: {
        type: 'object',
        required: ['content'],
        properties: {
          content: { type: 'string', minLength: 1 },
          visibility: { type: 'string', enum: ['INTERNAL', 'CUSTOMER'], default: 'INTERNAL' },
        },
      },
      response: { 201: { type: 'object', properties: { data: noteItem } }, 401: unauthorized, 404: notFound },
    },
  }, loanApplicationsController.addNote);
}
