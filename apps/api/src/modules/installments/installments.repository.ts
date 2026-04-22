import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { loanInstallments } from '../../db/schema/loan-installments.schema';

export class InstallmentsRepository {
  async findByLoanId(loanId: string) {
    return db
      .select()
      .from(loanInstallments)
      .where(eq(loanInstallments.loanId, loanId))
      .orderBy(loanInstallments.installmentNumber);
  }

  async findById(id: string) {
    const [row] = await db
      .select()
      .from(loanInstallments)
      .where(eq(loanInstallments.id, id));
    return row ?? null;
  }
}
