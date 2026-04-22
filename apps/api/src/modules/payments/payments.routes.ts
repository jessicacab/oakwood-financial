import type { FastifyInstance } from 'fastify';

export async function paymentsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { message: 'payments routes – wip' };
  });
}
