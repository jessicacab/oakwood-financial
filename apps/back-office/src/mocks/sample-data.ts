import type { User } from '@/types/user.types';
import type { LoanApplication } from '@/types/loan-application.types';
import type { Loan } from '@/types/loan.types';
import type { LoanProduct } from '@/types/loan-product.types';
import type { Payment } from '@/types/payment.types';
import type { Installment } from '@/types/installment.types';

export const SAMPLE_USERS: User[] = [
  { id: 'usr-001', name: 'Alice Johnson', email: 'alice@example.com', role: 'admin', createdAt: '2025-01-10T08:00:00Z', updatedAt: '2025-01-10T08:00:00Z' },
  { id: 'usr-002', name: 'Bob Martinez', email: 'bob@example.com', role: 'officer', createdAt: '2025-02-14T09:00:00Z', updatedAt: '2025-02-14T09:00:00Z' },
  { id: 'usr-003', name: 'Carol White', email: 'carol@example.com', role: 'client', createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
  { id: 'usr-004', name: 'David Lee', email: 'david@example.com', role: 'client', createdAt: '2025-04-05T11:00:00Z', updatedAt: '2025-04-05T11:00:00Z' },
  { id: 'usr-005', name: 'Eva Chen', email: 'eva@example.com', role: 'officer', createdAt: '2025-05-20T12:00:00Z', updatedAt: '2025-05-20T12:00:00Z' },
];

export const SAMPLE_LOAN_PRODUCTS: LoanProduct[] = [
  { id: 'lp-001', name: 'Personal Loan', description: 'For personal use', minAmount: 500, maxAmount: 10000, interestRate: 12, minTermMonths: 3, maxTermMonths: 24, isActive: true, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'lp-002', name: 'Business Loan', description: 'Small business financing', minAmount: 5000, maxAmount: 100000, interestRate: 9.5, minTermMonths: 6, maxTermMonths: 60, isActive: true, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'lp-003', name: 'Emergency Loan', description: 'Quick emergency funds', minAmount: 100, maxAmount: 2000, interestRate: 18, minTermMonths: 1, maxTermMonths: 6, isActive: true, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'lp-004', name: 'Education Loan', description: 'For tuition and study fees', minAmount: 1000, maxAmount: 50000, interestRate: 7, minTermMonths: 12, maxTermMonths: 84, isActive: false, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
];

export const SAMPLE_LOAN_APPLICATIONS: LoanApplication[] = [
  { id: 'app-001', userId: 'usr-003', productId: 'lp-001', termId: 'term-001', requestedAmount: '3000.00', status: 'SUBMITTED', purpose: 'Home renovation', createdAt: '2025-12-01T09:00:00Z' },
  { id: 'app-002', userId: 'usr-004', productId: 'lp-002', termId: 'term-002', requestedAmount: '25000.00', status: 'IN_REVIEW', purpose: 'Expanding grocery store', createdAt: '2025-12-05T10:00:00Z' },
  { id: 'app-003', userId: 'usr-003', productId: 'lp-003', termId: 'term-003', requestedAmount: '800.00', status: 'APPROVED', purpose: 'Medical expenses', createdAt: '2025-11-20T14:00:00Z' },
  { id: 'app-004', userId: 'usr-004', productId: 'lp-001', termId: 'term-001', requestedAmount: '5000.00', status: 'REJECTED', purpose: 'Debt consolidation', createdAt: '2025-10-15T11:00:00Z' },
  { id: 'app-005', userId: 'usr-003', productId: 'lp-004', termId: 'term-004', requestedAmount: '12000.00', status: 'DRAFT', createdAt: '2025-09-01T08:00:00Z' },
];

export const SAMPLE_LOANS: Loan[] = [
  { id: 'ln-001', applicationId: 'app-003', userId: 'usr-003', loanProductId: 'lp-003', principal: 800, interestRate: 18, termMonths: 3, status: 'active', disbursedAt: '2025-11-22T00:00:00Z', createdAt: '2025-11-22T00:00:00Z', updatedAt: '2025-11-22T00:00:00Z' },
  { id: 'ln-002', applicationId: 'app-002', userId: 'usr-004', loanProductId: 'lp-002', principal: 25000, interestRate: 9.5, termMonths: 36, status: 'active', disbursedAt: '2025-12-10T00:00:00Z', createdAt: '2025-12-10T00:00:00Z', updatedAt: '2025-12-10T00:00:00Z' },
  { id: 'ln-003', applicationId: 'app-001', userId: 'usr-003', loanProductId: 'lp-001', principal: 3000, interestRate: 12, termMonths: 12, status: 'paid', disbursedAt: '2024-06-01T00:00:00Z', createdAt: '2024-06-01T00:00:00Z', updatedAt: '2025-06-01T00:00:00Z' },
  { id: 'ln-004', applicationId: 'app-004', userId: 'usr-004', loanProductId: 'lp-001', principal: 1500, interestRate: 12, termMonths: 6, status: 'defaulted', disbursedAt: '2024-03-01T00:00:00Z', createdAt: '2024-03-01T00:00:00Z', updatedAt: '2024-09-01T00:00:00Z' },
];

export const SAMPLE_PAYMENTS: Payment[] = [
  { id: 'pay-001', loanId: 'ln-001', amount: 280, method: 'bank_transfer', status: 'completed', referenceNumber: 'REF-2001', paidAt: '2025-12-22T10:00:00Z', createdAt: '2025-12-22T10:00:00Z', updatedAt: '2025-12-22T10:00:00Z' },
  { id: 'pay-002', loanId: 'ln-002', amount: 795, method: 'mobile_money', status: 'completed', referenceNumber: 'REF-2002', paidAt: '2026-01-10T09:00:00Z', createdAt: '2026-01-10T09:00:00Z', updatedAt: '2026-01-10T09:00:00Z' },
  { id: 'pay-003', loanId: 'ln-001', amount: 280, method: 'cash', status: 'pending', createdAt: '2026-01-22T00:00:00Z', updatedAt: '2026-01-22T00:00:00Z' },
  { id: 'pay-004', loanId: 'ln-002', amount: 795, method: 'bank_transfer', status: 'failed', referenceNumber: 'REF-2004', createdAt: '2026-02-10T09:00:00Z', updatedAt: '2026-02-10T09:00:00Z' },
];

export const SAMPLE_INSTALLMENTS: Record<string, Installment[]> = {
  'ln-001': [
    { id: 'ins-001', loanId: 'ln-001', dueDate: '2025-12-22T00:00:00Z', amount: 280, principal: 256, interest: 24, status: 'paid', paidAt: '2025-12-22T10:00:00Z', createdAt: '2025-11-22T00:00:00Z', updatedAt: '2025-12-22T10:00:00Z' },
    { id: 'ins-002', loanId: 'ln-001', dueDate: '2026-01-22T00:00:00Z', amount: 280, principal: 260, interest: 20, status: 'pending', createdAt: '2025-11-22T00:00:00Z', updatedAt: '2025-11-22T00:00:00Z' },
    { id: 'ins-003', loanId: 'ln-001', dueDate: '2026-02-22T00:00:00Z', amount: 280, principal: 264, interest: 16, status: 'pending', createdAt: '2025-11-22T00:00:00Z', updatedAt: '2025-11-22T00:00:00Z' },
  ],
  'ln-002': [
    { id: 'ins-004', loanId: 'ln-002', dueDate: '2026-01-10T00:00:00Z', amount: 795, principal: 597, interest: 198, status: 'paid', paidAt: '2026-01-10T09:00:00Z', createdAt: '2025-12-10T00:00:00Z', updatedAt: '2026-01-10T09:00:00Z' },
    { id: 'ins-005', loanId: 'ln-002', dueDate: '2026-02-10T00:00:00Z', amount: 795, principal: 602, interest: 193, status: 'overdue', createdAt: '2025-12-10T00:00:00Z', updatedAt: '2025-12-10T00:00:00Z' },
    { id: 'ins-006', loanId: 'ln-002', dueDate: '2026-03-10T00:00:00Z', amount: 795, principal: 607, interest: 188, status: 'pending', createdAt: '2025-12-10T00:00:00Z', updatedAt: '2025-12-10T00:00:00Z' },
  ],
};
