import fp from 'fastify-plugin';
import cors from '@fastify/cors';
import type { FastifyPluginAsync } from 'fastify';
import { env } from '../config/env';

const corsPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.register(cors, {
    origin: [env.CLIENT_ORIGIN, env.MODERATOR_ORIGIN, env.BACK_OFFICE_ORIGIN],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    maxAge: 86400,
  });
};

export default fp(corsPlugin, { name: 'cors' });
