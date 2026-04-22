import { FastifyInstance } from 'fastify';
import { loanProductsRoutes } from '../../modules/loan-products/loan-products.routes';
import { loanApplicationsRoutes } from '../../modules/loan-applications/loan-applications.routes';
import { userLoansRoutes } from '../../modules/user-loans/user-loans.routes';
import { installmentsRoutes } from '../../modules/installments/installments.routes';
import { paymentsRoutes } from '../../modules/payments/payments.routes';
import { checkDiscountingClientRoutes } from '../../modules/check-discounting/check-discounting.routes';
import { requireAuth } from '../../lib/session';

/**
 * Client-facing API routes for borrower/customer frontend
 * Mounted at /api/client/*
 */
export async function clientRoutes(fastify: FastifyInstance) {
  // Loan products - view available products
    fastify.addHook('preHandler', requireAuth);
  fastify.register(loanProductsRoutes, { prefix: '/loan-products' });
  
  // Loan applications - borrowers create/view their own applications
  fastify.register(loanApplicationsRoutes, { prefix: '/loan-applications' });
  
  // User loans - borrowers view their own loans
  fastify.register(userLoansRoutes, { prefix: '/loans' });
  
  // Installments - view their own payment schedule
  fastify.register(installmentsRoutes, { prefix: '/installments' });
  
  // Payments - make payments on their loans
  fastify.register(paymentsRoutes, { prefix: '/payments' });

  // Check discounting - customers submit and track check requests
  fastify.register(checkDiscountingClientRoutes, { prefix: '/check-discounting' });
}
