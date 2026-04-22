import type { FastifyInstance } from 'fastify';
import { userLoansController } from './user-loans.controller';

const TAG = ['User Loans'];

const loanResponse = { type: 'object', properties: { data: { $ref: 'UserLoan#' } } };
const loanListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'UserLoan#' } } } };
const idParam = { $ref: 'IdParam#' };
const notFound = { $ref: 'ErrorResponse#' };
const unprocessable = { $ref: 'ValidationErrorResponse#' };
const unauthorized = { $ref: 'ErrorResponse#' };

const createBody = {
  type: 'object',
  required: ['applicationId', 'principalAmount', 'termMonths', 'interestRate', 'originationFee'],
  properties: {
    applicationId: { type: 'string', description: 'ID of an APPROVED loan application' },
    principalAmount: { type: 'number', exclusiveMinimum: 0 },
    currency: { type: 'string', default: 'USD' },
    termMonths: { type: 'integer', minimum: 1 },
    interestRate: { type: 'number', minimum: 0, maximum: 1 },
    apr: { type: 'number', minimum: 0, maximum: 1 },
    originationFee: { type: 'number', minimum: 0, maximum: 1 },
    startDate: { type: 'string', format: 'date-time' },
  },
};

const statusBody = {
  type: 'object',
  required: ['status'],
  properties: {
    status: {
      type: 'string',
      enum: ['PENDING_DISBURSE', 'DISBURSED', 'ACTIVE', 'DELINQUENT', 'CLOSED', 'DEFAULTED'],
    },
  },
};

const balancesBody = {
  type: 'object',
  properties: {
    outstandingPrincipal: { type: 'number', minimum: 0 },
    outstandingInterest: { type: 'number', minimum: 0 },
    outstandingFees: { type: 'number', minimum: 0 },
    nextDueDate: { type: 'string', format: 'date-time', nullable: true },
  },
};

export async function userLoansRoutes(fastify: FastifyInstance) {
  // GET /api/user-loans/my – must be before /:id
  fastify.get('/my', {
    schema: {
      tags: TAG,
      summary: "List the authenticated borrower's loans",
      security: [{ cookieAuth: [] }],
      response: {
        200: loanListResponse,
        401: unauthorized,
      },
    },
  }, userLoansController.getMine);

  // GET /api/user-loans
  fastify.get('/', {
    schema: {
      tags: TAG,
      summary: 'List all user loans',
      description: 'Admin/officer view — returns every disbursed loan.',
      security: [{ cookieAuth: [] }],
      response: {
        200: loanListResponse,
      },
    },
  }, userLoansController.getAll);

  // GET /api/user-loans/:id
  fastify.get('/:id', {
    schema: {
      tags: TAG,
      summary: 'Get user loan by ID',
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: loanResponse,
        404: notFound,
      },
    },
  }, userLoansController.getById);

  // POST /api/user-loans
  fastify.post('/', {
    schema: {
      tags: TAG,
      summary: 'Disburse a new loan',
      description: 'Creates a loan from an APPROVED application. The application must not already have a linked loan.',
      security: [{ cookieAuth: [] }],
      body: createBody,
      response: {
        201: loanResponse,
        400: notFound,
        422: unprocessable,
      },
    },
  }, userLoansController.create);

  // PATCH /api/user-loans/:id/status
  fastify.patch('/:id/status', {
    schema: {
      tags: TAG,
      summary: 'Transition loan status',
      description:
        'Valid transitions: PENDING_DISBURSE→DISBURSED|DEFAULTED, DISBURSED→ACTIVE, ' +
        'ACTIVE→DELINQUENT|CLOSED|DEFAULTED, DELINQUENT→ACTIVE|CLOSED|DEFAULTED.',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: statusBody,
      response: {
        200: loanResponse,
        400: notFound,
        404: notFound,
      },
    },
  }, userLoansController.updateStatus);

  // PATCH /api/user-loans/:id/balances
  fastify.patch('/:id/balances', {
    schema: {
      tags: TAG,
      summary: 'Adjust outstanding balances',
      description: 'Used internally by payment processing to update outstanding principal, interest, and fees.',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: balancesBody,
      response: {
        200: loanResponse,
        404: notFound,
        422: unprocessable,
      },
    },
  }, userLoansController.adjustBalances);
}
