import type { FastifyRequest, FastifyReply } from 'fastify';
/**
 * Get the current session from a Fastify request.
 * Uses better-auth's fromNodeHeaders helper to convert Node headers.
 *
 * @example
 * const session = await getSession(request);
 * if (!session) return reply.status(401).send({ error: 'Unauthorized' });
 */
export declare function getSession(request: FastifyRequest): Promise<{
    session: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        expiresAt: Date;
        token: string;
        ipAddress?: string | null | undefined | undefined;
        userAgent?: string | null | undefined | undefined;
        impersonatedBy?: string | null | undefined;
    };
    user: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        emailVerified: boolean;
        name: string;
        image?: string | null | undefined | undefined;
        firstName: string;
        lastName: string;
        idNumber?: string | null | undefined;
        phoneNumber?: string | null | undefined;
        banned: boolean | null | undefined;
        role?: string | null | undefined;
        banReason?: string | null | undefined;
        banExpires?: Date | null | undefined;
        twoFactorEnabled: boolean | null | undefined;
    };
} | null>;
/**
 * Fastify preHandler hook that enforces authentication.
 * Attach it to any route that requires a logged-in user.
 *
 * @example
 * fastify.get('/protected', { preHandler: requireAuth }, handler);
 */
export declare function requireAuth(request: FastifyRequest, reply: FastifyReply): Promise<undefined>;
export declare function requireAdminAuth(request: FastifyRequest, reply: FastifyReply): Promise<undefined>;
//# sourceMappingURL=session.d.ts.map