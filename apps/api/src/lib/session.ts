import { fromNodeHeaders } from 'better-auth/node';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { auth } from '../lib/auth';

/**
 * Get the current session from a Fastify request.
 * Uses better-auth's fromNodeHeaders helper to convert Node headers.
 *
 * @example
 * const session = await getSession(request);
 * if (!session) return reply.status(401).send({ error: 'Unauthorized' });
 */
export async function getSession(request: FastifyRequest) {
  console.log('Getting session for request with headers:', request.headers);
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });
  console.log('Retrieved session:', session);
  return session;
}

/**
 * Fastify preHandler hook that enforces authentication.
 * Attach it to any route that requires a logged-in user.
 *
 * @example
 * fastify.get('/protected', { preHandler: requireAuth }, handler);
 */

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const session = await getSession(request);
  if (!session) {
    return reply.status(401).send({ error: 'Unauthorized' });
  } (request as FastifyRequest & { session: typeof session }).session = session;
}
export async function requireAdminAuth(request: FastifyRequest, reply: FastifyReply) {
  const session = await getSession(request);
  if (!session || session.user.role !== 'admin') {

    return reply.status(401).send({ error: 'Unauthorized' });
  }
  // Attach session to request for downstream use
  (request as FastifyRequest & { session: typeof session }).session = session;
}
