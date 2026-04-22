import { FastifyInstance } from 'fastify';

export default async (fastify: FastifyInstance) => {
  fastify.get('/', async () => {
    return { message: 'Hello API' };
  });
}
