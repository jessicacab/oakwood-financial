import fp from 'fastify-plugin';
import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db';

declare module 'fastify' {
  interface FastifyInstance {
    db: typeof db;
  }
}

const dbPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorate('db', db);

  fastify.addHook('onClose', async () => {
    fastify.log.info('DB connection closed.');
  });
};

export default fp(dbPlugin, { name: 'db' });
