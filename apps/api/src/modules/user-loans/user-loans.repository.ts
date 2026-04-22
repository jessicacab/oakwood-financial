import { eq, desc, getTableColumns } from 'drizzle-orm';
import { db } from '../../db';
import { generateLoanNumber } from '../../lib/generate-number';
import { userLoans } from '../../db/schema/user-loans.schema';
import { loanApplications } from '../../db/schema/loan-applications.schema';
import { loanProducts } from '../../db/schema/loan-products.schema';
import { user } from '../../db/schema/auth.schema';
import { loanInstallments } from '../../db/schema/loan-installments.schema';
import type { AmortizationRow } from '../../lib/amortization';
import type { CreateUserLoan, LoanStatus, AdjustBalances } from '../../types/user-loans.types';

export class UserLoansRepository {
  async findAll() {
    return db.select().from(userLoans).orderBy(desc(userLoans.createdAt));
  }

  async findByUser(userId: string) {
    return db
      .select({
        ...getTableColumns(userLoans),
        productName: loanProducts.name,
        fixedMonthlyPayment: userLoans.fixedMonthlyPayment,

      })
      .from(userLoans)
      .leftJoin(loanProducts, eq(userLoans.productId, loanProducts.id))
      .where(eq(userLoans.userId, userId))
      .orderBy(desc(userLoans.createdAt));
  }

  async findById(id: string) {
    const [row] = await db
      .select({
        ...getTableColumns(userLoans),
        applicationNumber: loanApplications.applicationNumber,
        userIdNumber: user.idNumber,
        userName: user.name,
        userEmail: user.email,
        userFirstName: user.firstName,
        userLastName: user.lastName,
        userPhone: user.phoneNumber,
        productName: loanProducts.name,
        fixedMonthlyPayment: userLoans.fixedMonthlyPayment,
      })
      .from(userLoans)
      .leftJoin(loanApplications, eq(userLoans.applicationId, loanApplications.id))
      .leftJoin(user, eq(userLoans.userId, user.id))
      .leftJoin(loanProducts, eq(userLoans.productId, loanProducts.id))
      .where(eq(userLoans.id, id));
    return row ?? null;
  }

  async findByApplicationId(applicationId: string) {
    const [row] = await db
      .select()
      .from(userLoans)
      .where(eq(userLoans.applicationId, applicationId));
    return row ?? null;
  }

  async findApplicationById(id: string) {
    const [row] = await db
      .select()
      .from(loanApplications)
      .where(eq(loanApplications.id, id));
    return row ?? null;
  }

  async findProductById(id: string) {
    const [row] = await db
      .select()
      .from(loanProducts)
      .where(eq(loanProducts.id, id));
    return row ?? null;
  }

  /**
   * Atomically creates the loan record and bulk-inserts all installment rows
   * in a single transaction, then stamps nextDueDate from the first installment.
   */
  async createWithInstallments(
    userId: string,
    productId: string,
    data: CreateUserLoan,
    startDate: Date,
    schedule: AmortizationRow[],
  ) {
    const loanNumber = await generateLoanNumber();

    return db.transaction(async (tx) => {
      // 1. Insert the loan record
      const [loan] = await tx
        .insert(userLoans)
        .values({
          userId,
          loanNumber,
          applicationId: data.applicationId,
          productId,
          principalAmount: String(data.principalAmount),
          currency: data.currency,
          termMonths: data.termMonths,
          interestRate: String(data.interestRate),
          apr: data.apr !== undefined ? String(data.apr) : null,
          originationFee: String(data.originationFee),
          status: 'ACTIVE',
          startDate,
          disbursedAt: new Date(),
          outstandingPrincipal: String(data.principalAmount),
          outstandingInterest: '0',
          outstandingFees: '0',
        })
        .returning();

      // 2. Bulk-insert all installment rows
      await tx.insert(loanInstallments).values(
        schedule.map((row) => ({
          loanId: loan.id,
          installmentNumber: row.installmentNumber,
          dueDate: row.dueDate,
          principalDue: row.principalDue,
          interestDue: row.interestDue,
          feesDue: row.feesDue,
          totalDue: row.totalDue,
          status: 'UPCOMING' as const,
        })),
      );

      // 3. Stamp the first installment's due date as the loan's nextDueDate
      const [updatedLoan] = await tx
        .update(userLoans)
        .set({ nextDueDate: schedule[0].dueDate, updatedAt: new Date() })
        .where(eq(userLoans.id, loan.id))
        .returning();

      return updatedLoan;
    });
  }

  async updateStatus(id: string, status: LoanStatus) {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: new Date(),
    };

    if (status === 'DISBURSED') patch.disbursedAt = new Date();
    if (['CLOSED', 'DEFAULTED'].includes(status)) patch.closedAt = new Date();

    const [row] = await db
      .update(userLoans)
      .set(patch)
      .where(eq(userLoans.id, id))
      .returning();
    return row ?? null;
  }

  async adjustBalances(id: string, data: AdjustBalances) {
    const patch: Record<string, unknown> = { updatedAt: new Date() };

    if (data.outstandingPrincipal !== undefined) {
      patch.outstandingPrincipal = String(data.outstandingPrincipal);
    }
    if (data.outstandingInterest !== undefined) {
      patch.outstandingInterest = String(data.outstandingInterest);
    }
    if (data.outstandingFees !== undefined) {
      patch.outstandingFees = String(data.outstandingFees);
    }
    if (data.nextDueDate !== undefined) {
      patch.nextDueDate = data.nextDueDate ? new Date(data.nextDueDate) : null;
    }

    const [row] = await db
      .update(userLoans)
      .set(patch)
      .where(eq(userLoans.id, id))
      .returning();
    return row ?? null;
  }
}
