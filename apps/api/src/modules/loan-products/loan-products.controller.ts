import type { FastifyRequest, FastifyReply } from 'fastify';
import { LoanProductsService } from './loan-products.service';
import {
  createLoanProductSchema,
  updateLoanProductSchema,
  loanProductParamsSchema,
  createLoanProductTermSchema,
  updateLoanProductTermSchema,
  loanProductTermParamsSchema,
} from '../../types/loan-products.types';

const service = new LoanProductsService();

export const loanProductsController = {
  /** GET /api/loan-products – all products (admin) */
  async getAll(_req: FastifyRequest, reply: FastifyReply) {
    const data = await service.getAll();
    return reply.send({ data });
  },

  /** GET /api/loan-products/options – active products for client dropdown */
  async getOptions(_req: FastifyRequest, reply: FastifyReply) {
    const data = await service.getOptions();
    return reply.send({ data });
  },

  /** GET /api/loan-products/:id */
  async getById(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanProductParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  },

  /** POST /api/loan-products */
  async create(req: FastifyRequest, reply: FastifyReply) {
    const body = createLoanProductSchema.parse(req.body);
    const data = await service.create(body);
    return reply.status(201).send({ data });
  },

  /** PATCH /api/loan-products/:id */
  async update(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanProductParamsSchema.parse(req.params);
    const body = updateLoanProductSchema.parse(req.body);
    const data = await service.update(id, body);
    return reply.send({ data });
  },

  /** DELETE /api/loan-products/:id */
  async remove(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanProductParamsSchema.parse(req.params);
    await service.remove(id);
    return reply.status(204).send();
  },

  // ─── Term handlers ──────────────────────────────────────────────────────────

  /** GET /api/loan-products/:id/terms */
  async getTerms(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanProductParamsSchema.parse(req.params);
    const data = await service.getTerms(id);
    return reply.send({ data });
  },

  /** POST /api/loan-products/:id/terms */
  async addTerm(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanProductParamsSchema.parse(req.params);
    const body = createLoanProductTermSchema.parse(req.body);
    const data = await service.addTerm(id, body);
    return reply.status(201).send({ data });
  },

  /** PATCH /api/loan-products/:id/terms/:termId */
  async updateTerm(req: FastifyRequest, reply: FastifyReply) {
    const { id, termId } = loanProductTermParamsSchema.parse(req.params);
    const body = updateLoanProductTermSchema.parse(req.body);
    const data = await service.updateTerm(id, termId, body);
    return reply.send({ data });
  },

  /** DELETE /api/loan-products/:id/terms/:termId */
  async removeTerm(req: FastifyRequest, reply: FastifyReply) {
    const { id, termId } = loanProductTermParamsSchema.parse(req.params);
    await service.removeTerm(id, termId);
    return reply.status(204).send();
  },
};
