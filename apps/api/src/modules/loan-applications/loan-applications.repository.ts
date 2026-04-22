import { eq, desc, and } from 'drizzle-orm';
import { db } from '../../db';
import { generateApplicationNumber } from '../../lib/generate-number';
import { loanApplications, applicationNotes } from '../../db/schema/loan-applications.schema';
import { user } from '../../db/schema/auth.schema';
import type {
  CreateLoanApplication,
  UpdateLoanApplication,
  ApplicationStatus,
} from '../../types/loan-applications.types';
import { loanProducts, loanProductTerms } from '../../db/schema';

export class LoanApplicationsRepository {
  async findAll() {
    return db
      .select({
        id: loanApplications.id,
        applicationNumber: loanApplications.applicationNumber,
        userId: loanApplications.userId,
        productId: loanApplications.productId,
        termId: loanApplications.termId,
        requestedAmount: loanApplications.requestedAmount,
        declaredIncome: loanApplications.declaredIncome,
        declaredExpenses: loanApplications.declaredExpenses,
        purpose: loanApplications.purpose,
        status: loanApplications.status,
        submittedAt: loanApplications.submittedAt,
        decidedAt: loanApplications.decidedAt,
        createdAt: loanApplications.createdAt,
        userName: user.name,
        userEmail: user.email,
      })
      .from(loanApplications)
      .innerJoin(user, eq(loanApplications.userId, user.id))
      .orderBy(desc(loanApplications.createdAt));
  }

  async findByUser(userId: string) {
    return db
      .select()
      .from(loanApplications)
      .where(eq(loanApplications.userId, userId))
      .orderBy(desc(loanApplications.createdAt));
  }

  async findById(id: string) {
    const [row] = await db
      .select({
        id: loanApplications.id,
        ownerId: loanApplications.userId,
        userId: user.idNumber,
        applicationNumber: loanApplications.applicationNumber,
        productId: loanApplications.productId,
        termId: loanApplications.termId,
        term: loanProductTerms.termMonths,
        product: loanProducts.name,
        requestedAmount: loanApplications.requestedAmount,
        declaredIncome: loanApplications.declaredIncome,
        declaredExpenses: loanApplications.declaredExpenses,
        purpose: loanApplications.purpose,
        status: loanApplications.status,
        submittedAt: loanApplications.submittedAt,
        decidedAt: loanApplications.decidedAt,
        createdAt: loanApplications.createdAt,
        userName: user.name,
        userEmail: user.email,
      })
      .from(loanApplications)
      .innerJoin(user, eq(loanApplications.userId, user.id))
      .innerJoin(loanProducts, eq(loanApplications.productId, loanProducts.id))
      .innerJoin(loanProductTerms, eq(loanApplications.termId, loanProductTerms.id))
      .where(eq(loanApplications.id, id));
    return row ?? null;
  }

  async create(userId: string, data: CreateLoanApplication) {
    const applicationNumber = await generateApplicationNumber();
    const [row] = await db
      .insert(loanApplications)
      .values({
        userId,
        applicationNumber,
        productId: data.productId,
        termId: data.termId,
        requestedAmount: String(data.requestedAmount),
        declaredIncome: data.declaredIncome !== undefined ? String(data.declaredIncome) : null,
        declaredExpenses: data.declaredExpenses !== undefined ? String(data.declaredExpenses) : null,
        purpose: data.purpose ?? null,
        status: 'SUBMITTED',
      })
      .returning();
    return row;
  }

  async update(id: string, data: UpdateLoanApplication) {
    const patch: Record<string, unknown> = {};

    if (data.productId !== undefined) patch.productId = data.productId;
    if (data.termId !== undefined) patch.termId = data.termId;
    if (data.requestedAmount !== undefined) patch.requestedAmount = String(data.requestedAmount);
    if (data.declaredIncome !== undefined) patch.declaredIncome = String(data.declaredIncome);
    if (data.declaredExpenses !== undefined) patch.declaredExpenses = String(data.declaredExpenses);
    if (data.purpose !== undefined) patch.purpose = data.purpose;

    const [row] = await db
      .update(loanApplications)
      .set(patch)
      .where(eq(loanApplications.id, id))
      .returning();
    return row ?? null;
  }

  async updateStatus(id: string, status: ApplicationStatus) {
    const patch: Record<string, unknown> = { status };

    if (status === 'SUBMITTED') patch.submittedAt = new Date();
    if (['APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) patch.decidedAt = new Date();

    const [row] = await db
      .update(loanApplications)
      .set(patch)
      .where(eq(loanApplications.id, id))
      .returning();
    return row ?? null;
  }

  async remove(id: string) {
    const [row] = await db
      .delete(loanApplications)
      .where(eq(loanApplications.id, id))
      .returning();
    return row ?? null;
  }

  async findNotes(applicationId: string, visibilityFilter?: 'INTERNAL' | 'CUSTOMER') {
    return db
      .select({
        id: applicationNotes.id,
        applicationId: applicationNotes.applicationId,
        authorId: applicationNotes.authorId,
        content: applicationNotes.content,
        visibility: applicationNotes.visibility,
        createdAt: applicationNotes.createdAt,
        author: { name: user.name, email: user.email },
      })
      .from(applicationNotes)
      .innerJoin(user, eq(applicationNotes.authorId, user.id))
      .where(
        visibilityFilter
          ? and(eq(applicationNotes.applicationId, applicationId), eq(applicationNotes.visibility, visibilityFilter))
          : eq(applicationNotes.applicationId, applicationId),
      )
      .orderBy(desc(applicationNotes.createdAt));
  }

  async addNote(applicationId: string, authorId: string, content: string, visibility: 'INTERNAL' | 'CUSTOMER' = 'INTERNAL') {
    const [row] = await db
      .insert(applicationNotes)
      .values({ applicationId, authorId, content, visibility })
      .returning();
    return row;
  }
}
