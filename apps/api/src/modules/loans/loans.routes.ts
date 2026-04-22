import type { FastifyInstance } from 'fastify';

export async function loansRoutes(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { message: 'loans routes – wip' };
  });
}
