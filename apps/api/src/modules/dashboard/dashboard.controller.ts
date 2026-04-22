import type { FastifyRequest, FastifyReply } from 'fastify';
import { DashboardService } from './dashboard.service';

const service = new DashboardService();

export const dashboardController = {
  /** GET /api/dashboard */
  async getDashboard(_req: FastifyRequest, reply: FastifyReply) {
    const data = await service.getDashboardData();
    return reply.send({ data });
  },
};
