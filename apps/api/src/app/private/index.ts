import { FastifyInstance } from 'fastify';
import { usersRoutes } from '../../modules/users/users.routes';
import { loanProductsRoutes } from '../../modules/loan-products/loan-products.routes';
import { loanApplicationsRoutes } from '../../modules/loan-applications/loan-applications.routes';
import { userLoansRoutes } from '../../modules/user-loans/user-loans.routes';
import { installmentsRoutes } from '../../modules/installments/installments.routes';
import { paymentsRoutes } from '../../modules/payments/payments.routes';
import { dashboardRoutes } from '../../modules/dashboard/dashboard.routes';
import { checkDiscountingPrivateRoutes } from '../../modules/check-discounting/check-discounting.routes';
import { requireAdminAuth } from '../../lib/session';

/**
 * Private API routes for back-office admin/officer use
 * Mounted at /api/private/*
 */
export async function privateRoutes(fastify: FastifyInstance) {
  // Require authentication for all private routes
  fastify.addHook('preHandler', requireAdminAuth);

  // User management
  fastify.register(usersRoutes, { prefix: '/users' });
  
  // Loan products management
  fastify.register(loanProductsRoutes, { prefix: '/loan-products' });
  
  // Loan applications management (view all, review, approve/reject)
  fastify.register(loanApplicationsRoutes, { prefix: '/loan-applications', isPrivate: true });
  
  // User loans management (disburse, manage)
  fastify.register(userLoansRoutes, { prefix: '/user-loans' });
  

  // Installments management
  fastify.register(installmentsRoutes, { prefix: '/installments' });
  
  // Payments management
  fastify.register(paymentsRoutes, { prefix: '/payments' });

  // Dashboard stats and recent data
  fastify.register(dashboardRoutes, { prefix: '/dashboard' });

  // Check discounting - admin management of requests and limits
  fastify.register(checkDiscountingPrivateRoutes, { prefix: '/check-discounting' });
}
