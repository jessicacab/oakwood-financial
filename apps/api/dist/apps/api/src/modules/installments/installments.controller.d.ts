import type { FastifyRequest, FastifyReply } from 'fastify';
export declare const installmentsController: {
    /** GET /api/private/installments/loan/:loanId — officer view, no ownership check */
    getByLoan(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    /** GET /api/client/installments/my/loan/:loanId — borrower view, ownership enforced */
    getByLoanForUser(req: FastifyRequest, reply: FastifyReply): Promise<never>;
};
//# sourceMappingURL=installments.controller.d.ts.map