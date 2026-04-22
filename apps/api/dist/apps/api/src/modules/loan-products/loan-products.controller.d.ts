import type { FastifyRequest, FastifyReply } from 'fastify';
export declare const loanProductsController: {
    /** GET /api/loan-products – all products (admin) */
    getAll(_req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/loan-products/options – active products for client dropdown */
    getOptions(_req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/loan-products/:id */
    getById(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** POST /api/loan-products */
    create(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** PATCH /api/loan-products/:id */
    update(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** DELETE /api/loan-products/:id */
    remove(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/loan-products/:id/terms */
    getTerms(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** POST /api/loan-products/:id/terms */
    addTerm(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** PATCH /api/loan-products/:id/terms/:termId */
    updateTerm(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** DELETE /api/loan-products/:id/terms/:termId */
    removeTerm(req: FastifyRequest, reply: FastifyReply): Promise<never>;
};
//# sourceMappingURL=loan-products.controller.d.ts.map