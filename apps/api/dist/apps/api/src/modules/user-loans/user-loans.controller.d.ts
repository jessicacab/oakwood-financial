import type { FastifyRequest, FastifyReply } from 'fastify';
export declare const userLoansController: {
    /** GET /api/user-loans – all loans (admin/officer) */
    getAll(_req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/user-loans/my – session user's own loans */
    getMine(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/user-loans/:id */
    getById(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** POST /api/user-loans – officer creates loan from approved application */
    create(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** PATCH /api/user-loans/:id/status */
    updateStatus(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** PATCH /api/user-loans/:id/balances */
    adjustBalances(req: FastifyRequest, reply: FastifyReply): Promise<never>;
};
//# sourceMappingURL=user-loans.controller.d.ts.map