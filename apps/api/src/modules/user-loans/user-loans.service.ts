import { UserLoansRepository } from './user-loans.repository';
import { calculateAmortizationSchedule } from '../../lib/amortization';
import { notFound, badRequest } from '../../lib/errors';
import type { CreateUserLoan, LoanStatus, AdjustBalances } from '../../types/user-loans.types';

export class UserLoansService {
  constructor(private readonly repo = new UserLoansRepository()) {}

  async getAll() {
    return this.repo.findAll();
  }

  async getByUser(userId: string) {
    return this.repo.findByUser(userId);
  }

  async getById(id: string) {
    const loan = await this.repo.findById(id);
    if (!loan) throw notFound();
    return loan;
  }

  /**
   * Officer creates a loan from an APPROVED application.
   * Pulls userId and productId from the application automatically.
   * Atomically generates the full Spitzer amortization schedule in the same transaction.
   */
  async create(data: CreateUserLoan) {
    // Business rule: application must exist and be APPROVED
    const application = await this.repo.findApplicationById(data.applicationId);
    if (!application) throw notFound('Loan application not found');
    if (application.status !== 'APPROVED') {
      throw badRequest(`Application must be APPROVED to create a loan (current: ${application.status})`);
    }

    // Business rule: no duplicate loan per application
    const existing = await this.repo.findByApplicationId(data.applicationId);
    if (existing) throw badRequest('A loan already exists for this application');

    // Business rule: product must exist
    const product = await this.repo.findProductById(application.productId);
    if (!product) throw notFound('Loan product not found');

    const startDate = data.startDate ? new Date(data.startDate) : new Date();

    // Calculate the full Spitzer amortization schedule (business logic — not DB)
    const schedule = calculateAmortizationSchedule(
      data.principalAmount,
      data.interestRate,
      data.termMonths,
      startDate,
    );

    return this.repo.createWithInstallments(
      application.userId,
      application.productId,
      data,
      startDate,
      schedule,
    );
  }

  async updateStatus(id: string, status: LoanStatus) {
    await this.getById(id);
    return this.repo.updateStatus(id, status);
  }

  async adjustBalances(id: string, data: AdjustBalances) {
    await this.getById(id);
    return this.repo.adjustBalances(id, data);
  }
}
