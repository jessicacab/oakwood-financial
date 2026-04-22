import type { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { InstallmentsService } from './installments.service';
import { getSession } from '../../lib/session';

const service = new InstallmentsService();

const loanParamsSchema = z.object({
  loanId: z.string().min(1, 'Invalid loan id'),
});

export const installmentsController = {
  /** GET /api/private/installments/loan/:loanId — officer view, no ownership check */
  async getByLoan(req: FastifyRequest, reply: FastifyReply) {
    const { loanId } = loanParamsSchema.parse(req.params);
    const data = await service.getByLoan(loanId);
    return reply.send({ data });
  },

  /** GET /api/client/installments/my/loan/:loanId — borrower view, ownership enforced */
  async getByLoanForUser(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { loanId } = loanParamsSchema.parse(req.params);
    const data = await service.getByLoanForUser(loanId, session.user.id);
    return reply.send({ data });
  },
};
