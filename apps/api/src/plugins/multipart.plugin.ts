import fp from 'fastify-plugin';
import multipart from '@fastify/multipart';
import type { FastifyPluginAsync } from 'fastify';

const multipartPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10 MB per file
      files: 10,                   // max 10 files per request
      fields: 20,                  // max non-file fields
    },
  });
};

export default fp(multipartPlugin, { name: 'multipart' });
