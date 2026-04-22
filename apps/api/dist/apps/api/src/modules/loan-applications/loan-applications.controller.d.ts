import type { FastifyRequest, FastifyReply } from 'fastify';
export declare const loanApplicationsController: {
    getAll(_req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getMine(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getById(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** POST /api/loan-applications
     *
     * Accepts multipart/form-data:
     *   - Form fields: productId, requestedAmount, requestedTermMonths,
     *                  declaredIncome, declaredExpenses, purpose
     *   - File fields:  `documents` (multiple) – each file should have an
     *                  accompanying `documentType_N` field (N = 0,1,2...)
     *                  Defaults to `OTHER` if not provided.
     */
    create(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** PATCH /api/loan-applications/:id */
    update(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** PATCH /api/loan-applications/:id/status */
    updateStatus(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** DELETE /api/loan-applications/:id */
    remove(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/loan-applications/:id/notes */
    getNotes(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** POST /api/loan-applications/:id/notes */
    addNote(req: FastifyRequest, reply: FastifyReply): Promise<never>;
};
//# sourceMappingURL=loan-applications.controller.d.ts.map