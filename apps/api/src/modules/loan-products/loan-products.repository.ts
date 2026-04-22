import { eq, desc } from 'drizzle-orm';
import { db } from '../../db';
import { loanProducts, loanProductTerms } from '../../db/schema/loan-products.schema';
import type { CreateLoanProduct, UpdateLoanProduct, CreateLoanProductTerm, UpdateLoanProductTerm } from '../../types/loan-products.types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function attachTerms<T extends { id: string }>(products: T[]) {
  if (products.length === 0) return products.map((p) => ({ ...p, terms: [] }));
  const allTerms = await db
    .select()
    .from(loanProductTerms)
    .where(eq(loanProductTerms.isActive, true))
    .orderBy(loanProductTerms.termMonths);
  return products.map((p) => ({
    ...p,
    terms: allTerms.filter((t) => t.productId === p.id),
  }));
}

// ─── Repository ───────────────────────────────────────────────────────────────

export class LoanProductsRepository {
  async findAll() {
    const rows = await db.select().from(loanProducts).orderBy(desc(loanProducts.createdAt));
    return attachTerms(rows);
  }

  async findAllActive() {
    const rows = await db
      .select()
      .from(loanProducts)
      .where(eq(loanProducts.isActive, true))
      .orderBy(desc(loanProducts.createdAt));
    return attachTerms(rows);
  }

  async findById(id: string) {
    const [product] = await db
      .select()
      .from(loanProducts)
      .where(eq(loanProducts.id, id));
    if (!product) return null;
    const terms = await db
      .select()
      .from(loanProductTerms)
      .where(eq(loanProductTerms.productId, id))
      .orderBy(loanProductTerms.termMonths);
    return { ...product, terms };
  }

  async create(data: CreateLoanProduct) {
    const [row] = await db
      .insert(loanProducts)
      .values({
        name: data.name,
        currency: data.currency,
        minAmount: String(data.minAmount),
        maxAmount: String(data.maxAmount),
        originationFee: String(data.originationFee),
        lateFeeFixed: String(data.lateFeeFixed),
        lateFeeDailyRate: String(data.lateFeeDailyRate),
        gracePeriodDays: data.gracePeriodDays,
        isActive: data.isActive,
      })
      .returning();
    return { ...row, terms: [] };
  }

  async update(id: string, data: UpdateLoanProduct) {
    const patch: Record<string, unknown> = {};

    if (data.name !== undefined) patch.name = data.name;
    if (data.currency !== undefined) patch.currency = data.currency;
    if (data.minAmount !== undefined) patch.minAmount = String(data.minAmount);
    if (data.maxAmount !== undefined) patch.maxAmount = String(data.maxAmount);
    if (data.originationFee !== undefined) patch.originationFee = String(data.originationFee);
    if (data.lateFeeFixed !== undefined) patch.lateFeeFixed = String(data.lateFeeFixed);
    if (data.lateFeeDailyRate !== undefined) patch.lateFeeDailyRate = String(data.lateFeeDailyRate);
    if (data.gracePeriodDays !== undefined) patch.gracePeriodDays = data.gracePeriodDays;
    if (data.isActive !== undefined) patch.isActive = data.isActive;

    const [row] = await db
      .update(loanProducts)
      .set(patch)
      .where(eq(loanProducts.id, id))
      .returning();
    return row ? this.findById(row.id) : null;
  }

  async remove(id: string) {
    const [row] = await db
      .delete(loanProducts)
      .where(eq(loanProducts.id, id))
      .returning();
    return row ?? null;
  }

  // ─── Term CRUD ─────────────────────────────────────────────────────────────

  async findTermsByProductId(productId: string) {
    return db
      .select()
      .from(loanProductTerms)
      .where(eq(loanProductTerms.productId, productId))
      .orderBy(loanProductTerms.termMonths);
  }

  async findTermById(termId: string) {
    const [row] = await db
      .select()
      .from(loanProductTerms)
      .where(eq(loanProductTerms.id, termId));
    return row ?? null;
  }

  async createTerm(productId: string, data: CreateLoanProductTerm) {
    const [row] = await db
      .insert(loanProductTerms)
      .values({
        productId,
        termMonths: data.termMonths,
        interestRate: String(data.interestRate),
        isActive: data.isActive,
      })
      .returning();
    return row;
  }

  async updateTerm(termId: string, data: UpdateLoanProductTerm) {
    const patch: Record<string, unknown> = {};
    if (data.termMonths !== undefined) patch.termMonths = data.termMonths;
    if (data.interestRate !== undefined) patch.interestRate = String(data.interestRate);
    if (data.isActive !== undefined) patch.isActive = data.isActive;

    const [row] = await db
      .update(loanProductTerms)
      .set(patch)
      .where(eq(loanProductTerms.id, termId))
      .returning();
    return row ?? null;
  }

  async deleteTerm(termId: string) {
    const [row] = await db
      .delete(loanProductTerms)
      .where(eq(loanProductTerms.id, termId))
      .returning();
    return row ?? null;
  }
}
