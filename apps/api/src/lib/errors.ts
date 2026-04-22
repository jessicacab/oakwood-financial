/**
 * Centralized error factory functions.
 *
 * Each function creates a plain Error with a `.code` that the global
 * Fastify error handler in app.ts maps to the correct HTTP status code.
 * Import these instead of defining local helpers in individual services.
 */

export type AppErrorCode =
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT';

export function notFound(msg = 'Not found') {
  const err = new Error(msg);
  (err as NodeJS.ErrnoException).code = 'NOT_FOUND';
  return err;
}

export function badRequest(msg: string) {
  const err = new Error(msg);
  (err as NodeJS.ErrnoException).code = 'BAD_REQUEST';
  return err;
}

export function unauthorized(msg = 'Unauthorized') {
  const err = new Error(msg);
  (err as NodeJS.ErrnoException).code = 'UNAUTHORIZED';
  return err;
}

export function forbidden(msg = 'Forbidden') {
  const err = new Error(msg);
  (err as NodeJS.ErrnoException).code = 'FORBIDDEN';
  return err;
}

export function conflict(msg: string) {
  const err = new Error(msg);
  (err as NodeJS.ErrnoException).code = 'CONFLICT';
  return err;
}
