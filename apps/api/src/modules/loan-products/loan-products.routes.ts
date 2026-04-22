import type { FastifyInstance } from 'fastify';
import { loanProductsController } from './loan-products.controller';

const TAG = ['Loan Products'];

const productResponse = { type: 'object', properties: { data: { $ref: 'LoanProduct#' } } };
const productListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'LoanProduct#' } } } };
const termResponse = { type: 'object', properties: { data: { $ref: 'LoanProductTerm#' } } };
const termListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'LoanProductTerm#' } } } };
const idParam = { $ref: 'IdParam#' };
const notFound = { $ref: 'ErrorResponse#' };
const unprocessable = { $ref: 'ValidationErrorResponse#' };

export async function loanProductsRoutes(fastify: FastifyInstance) {
  // GET /api/loan-products/options  – must be registered before /:id to avoid conflict
  fastify.get('/options', {
    schema: {
      tags: TAG,
      summary: 'List active loan products (dropdown)',
      description: 'Returns only active loan products for use in select/dropdown components.',
      response: {
        200: productListResponse,
      },
    },
  }, loanProductsController.getOptions);

  // GET /api/loan-products
  fastify.get('/', {
    schema: {
      tags: TAG,
      summary: 'List all loan products',
      response: {
        200: productListResponse,
      },
    },
  }, loanProductsController.getAll);

  // GET /api/loan-products/:id
  fastify.get('/:id', {
    schema: {
      tags: TAG,
      summary: 'Get loan product by ID',
      params: idParam,
      response: {
        200: productResponse,
        404: notFound,
      },
    },
  }, loanProductsController.getById);

  // POST /api/loan-products
  fastify.post('/', {
    schema: {
      tags: TAG,
      summary: 'Create a new loan product',
      security: [{ cookieAuth: [] }],
      body: { $ref: 'LoanProductInput#' },
      response: {
        201: productResponse,
        422: unprocessable,
      },
    },
  }, loanProductsController.create);

  // PATCH /api/loan-products/:id
  fastify.patch('/:id', {
    schema: {
      tags: TAG,
      summary: 'Update a loan product',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: { $ref: 'LoanProductInput#' },
      response: {
        200: productResponse,
        404: notFound,
        422: unprocessable,
      },
    },
  }, loanProductsController.update);

  // DELETE /api/loan-products/:id
  fastify.delete('/:id', {
    schema: {
      tags: TAG,
      summary: 'Delete a loan product',
      security: [{ cookieAuth: [] }],
      params: idParam,
      response: {
        200: { type: 'object', properties: { message: { type: 'string' } } },
        404: notFound,
      },
    },
  }, loanProductsController.remove);

  // ─── Term endpoints ────────────────────────────────────────────────────────

  // GET /api/loan-products/:id/terms
  fastify.get('/:id/terms', {
    schema: {
      tags: TAG,
      summary: 'List terms for a product',
      params: idParam,
      response: { 200: termListResponse, 404: notFound },
    },
  }, loanProductsController.getTerms);

  // POST /api/loan-products/:id/terms
  fastify.post('/:id/terms', {
    schema: {
      tags: TAG,
      summary: 'Add a term to a product',
      security: [{ cookieAuth: [] }],
      params: idParam,
      body: { $ref: 'LoanProductTermInput#' },
      response: { 201: termResponse, 404: notFound, 422: unprocessable },
    },
  }, loanProductsController.addTerm);

  // PATCH /api/loan-products/:id/terms/:termId
  fastify.patch('/:id/terms/:termId', {
    schema: {
      tags: TAG,
      summary: 'Update a product term',
      security: [{ cookieAuth: [] }],
      response: { 200: termResponse, 404: notFound, 422: unprocessable },
    },
  }, loanProductsController.updateTerm);

  // DELETE /api/loan-products/:id/terms/:termId
  fastify.delete('/:id/terms/:termId', {
    schema: {
      tags: TAG,
      summary: 'Delete a product term',
      security: [{ cookieAuth: [] }],
      response: { 204: {}, 404: notFound },
    },
  }, loanProductsController.removeTerm);
}
