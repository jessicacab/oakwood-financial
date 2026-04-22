import type { FastifyRequest, FastifyReply } from 'fastify';
import { UserLoansService } from './user-loans.service';
import {
  createUserLoanSchema,
  updateUserLoanStatusSchema,
  adjustBalancesSchema,
  userLoanParamsSchema,
} from '../../types/user-loans.types';
import { getSession } from '../../lib/session';

const service = new UserLoansService();

export const userLoansController = {
  /** GET /api/user-loans – all loans (admin/officer) */
  async getAll(_req: FastifyRequest, reply: FastifyReply) {
    const data = await service.getAll();
    return reply.send({ data });
  },

  /** GET /api/user-loans/my – session user's own loans */
  async getMine(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const data = await service.getByUser(session.user.id);
    return reply.send({ data });
  },

  /** GET /api/user-loans/:id */
  async getById(req: FastifyRequest, reply: FastifyReply) {
    const { id } = userLoanParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  },

  /** POST /api/user-loans – officer creates loan from approved application */
  async create(req: FastifyRequest, reply: FastifyReply) {
    const body = createUserLoanSchema.parse(req.body);
    const data = await service.create(body);
    return reply.status(201).send({ data });
  },

  /** PATCH /api/user-loans/:id/status */
  async updateStatus(req: FastifyRequest, reply: FastifyReply) {
    const { id } = userLoanParamsSchema.parse(req.params);
    const { status } = updateUserLoanStatusSchema.parse(req.body);
    const data = await service.updateStatus(id, status);
    return reply.send({ data });
  },

  /** PATCH /api/user-loans/:id/balances */
  async adjustBalances(req: FastifyRequest, reply: FastifyReply) {
    const { id } = userLoanParamsSchema.parse(req.params);
    const body = adjustBalancesSchema.parse(req.body);
    const data = await service.adjustBalances(id, body);
    return reply.send({ data });
  },
};
