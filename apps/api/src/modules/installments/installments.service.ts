import { InstallmentsRepository } from './installments.repository';
import { UserLoansRepository } from '../user-loans/user-loans.repository';
import { notFound, forbidden } from '../../lib/errors';

export class InstallmentsService {
  constructor(
    private readonly repo = new InstallmentsRepository(),
    private readonly loansRepo = new UserLoansRepository(),
  ) {}

  /** Officer view — any loan's installment schedule */
  async getByLoan(loanId: string) {
    const loan = await this.loansRepo.findById(loanId);
    if (!loan) throw notFound('Loan not found');
    return this.repo.findByLoanId(loanId);
  }

  /** Borrower view — only installments for a loan that belongs to the user */
  async getByLoanForUser(loanId: string, userId: string) {
    const loan = await this.loansRepo.findById(loanId);
    if (!loan) throw notFound('Loan not found');
    if (loan.userId !== userId) throw forbidden();
    return this.repo.findByLoanId(loanId);
  }
}
