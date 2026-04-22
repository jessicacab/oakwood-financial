import type { FastifyInstance } from 'fastify';
import { installmentsController } from './installments.controller';

const TAG = ['Installments'];

const installmentItem = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    loanId: { type: 'string' },
    installmentNumber: { type: 'integer' },
    dueDate: { type: 'string', format: 'date-time' },
    principalDue: { type: 'string' },
    interestDue: { type: 'string' },
    feesDue: { type: 'string' },
    totalDue: { type: 'string' },
    principalPaid: { type: 'string' },
    interestPaid: { type: 'string' },
    feesPaid: { type: 'string' },
    totalPaid: { type: 'string' },
    status: {
      type: 'string',
      enum: ['UPCOMING', 'DUE', 'PARTIAL', 'PAID', 'LATE', 'WAIVED'],
    },
    paidAt: { type: 'string', format: 'date-time', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
  },
};

const listResponse = {
  type: 'object',
  properties: { data: { type: 'array', items: installmentItem } },
};

const loanIdParam = {
  type: 'object',
  required: ['loanId'],
  properties: { loanId: { type: 'string' } },
};

const notFound = { $ref: 'ErrorResponse#' };
const unauthorized = { $ref: 'ErrorResponse#' };

export async function installmentsRoutes(fastify: FastifyInstance) {
  /**
   * GET /loan/:loanId
   * Officer route — returns the full installment schedule for any loan.
   * Mounted at /api/private/installments/loan/:loanId
   */
  fastify.get('/loan/:loanId', {
    schema: {
      tags: TAG,
      summary: 'List installment schedule for a loan',
      description: 'Returns all installments for a given loan ordered by installment number.',
      security: [{ cookieAuth: [] }],
      params: loanIdParam,
      response: {
        200: listResponse,
        404: notFound,
      },
    },
  }, installmentsController.getByLoan);

  /**
   * GET /my/loan/:loanId
   * Borrower route — returns the installment schedule only for loans owned by the
   * authenticated user. Mounted at /api/client/installments/my/loan/:loanId
   */
  fastify.get('/my/loan/:loanId', {
    schema: {
      tags: TAG,
      summary: "List the authenticated borrower's installments for a loan",
      security: [{ cookieAuth: [] }],
      params: loanIdParam,
      response: {
        200: listResponse,
        401: unauthorized,
        404: notFound,
      },
    },
  }, installmentsController.getByLoanForUser);
}
