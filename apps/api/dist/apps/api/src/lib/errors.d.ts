/**
 * Centralized error factory functions.
 *
 * Each function creates a plain Error with a `.code` that the global
 * Fastify error handler in app.ts maps to the correct HTTP status code.
 * Import these instead of defining local helpers in individual services.
 */
export type AppErrorCode = 'NOT_FOUND' | 'BAD_REQUEST' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'CONFLICT';
export declare function notFound(msg?: string): Error;
export declare function badRequest(msg: string): Error;
export declare function unauthorized(msg?: string): Error;
export declare function forbidden(msg?: string): Error;
export declare function conflict(msg: string): Error;
//# sourceMappingURL=errors.d.ts.map