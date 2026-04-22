import { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';

// Plugins
import swaggerPlugin from '../plugins/swagger.plugin';
import dbPlugin from '../plugins/db.plugin';
import corsPlugin from '../plugins/cors.plugin';
import multipartPlugin from '../plugins/multipart.plugin';

// Auth
import { auth } from '../lib/auth';

// API Routes
import { clientRoutes } from './client';
import { privateRoutes } from './private';

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface AppOptions {}

export async function app(fastify: FastifyInstance, _opts: AppOptions) {
  await fastify.register(swaggerPlugin);
  await fastify.register(corsPlugin);
  await fastify.register(dbPlugin);
  await fastify.register(multipartPlugin);

  // Global error handler
  fastify.setErrorHandler((error, _req, reply) => {
    if (error instanceof ZodError) {
      return reply.status(422).send({
        error: 'Validation failed',
        issues: error.flatten().fieldErrors,
      });
    }

    const code = (error as NodeJS.ErrnoException).code;
    const STATUS_MAP: Record<string, number> = {
      NOT_FOUND: 404,
      BAD_REQUEST: 400,
      UNAUTHORIZED: 401,
      FORBIDDEN: 403,
      CONFLICT: 409,
    };

    if (code && code in STATUS_MAP) {
      return reply.status(STATUS_MAP[code]).send({ error: error.message });
    }

    fastify.log.error(error);
    return reply.status(500).send({ error: 'Internal server error' });
  });

  // Mount better-auth handler at /api/auth/*
  fastify.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    async handler(request, reply) {
      const url = new URL(request.url, `http://${request.headers.host}`);

      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) headers.append(key, value.toString());
      });

      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
      });

      const response = await auth.handler(req);
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      reply.send(response.body ? await response.text() : null);
    },
  });

  // API Routes
  fastify.register(clientRoutes, { prefix: '/api/client' });
  fastify.register(privateRoutes, { prefix: '/api/private' });
}
