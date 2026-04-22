import type { FastifyInstance } from 'fastify';
import { UsersService } from './users.service';
import { userParamsSchema } from '../../types/users.types';
import type { FastifyRequest, FastifyReply } from 'fastify';

const TAG = ['Users'];
const userResponse = { type: 'object', properties: { data: { $ref: 'User#' } } };
const userListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'User#' } } } };
const notFound = { $ref: 'ErrorResponse#' };

const service = new UsersService();

export async function usersRoutes(fastify: FastifyInstance) {
  // GET /api/users
  fastify.get('/', {
    schema: {
      tags: TAG,
      summary: 'List all users',
      response: { 200: userListResponse },
    },
  }, async (_req: FastifyRequest, reply: FastifyReply) => {
    const data = await service.getAll();
    return reply.send({ data });
  });

  // GET /api/users/:id
  fastify.get('/:id', {
    schema: {
      tags: TAG,
      summary: 'Get user by ID',
      params: { $ref: 'IdParam#' },
      response: { 200: userResponse, 404: notFound },
    },
  }, async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = userParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  });

  // GET /api/users/:id/applications
  fastify.get('/:id/applications', {
    schema: {
      tags: TAG,
      summary: 'Get all loan applications for a user',
      params: { $ref: 'IdParam#' },
      response: {
        200: { type: 'object', properties: { data: { type: 'array', items: { $ref: 'LoanApplication#' } } } },
        404: notFound,
      },
    },
  }, async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = userParamsSchema.parse(req.params);
    const data = await service.getApplicationsByUser(id);
    return reply.send({ data });
  });
}
