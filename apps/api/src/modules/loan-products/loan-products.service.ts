import { LoanProductsRepository } from './loan-products.repository';
import { notFound } from '../../lib/errors';
import type { CreateLoanProduct, UpdateLoanProduct, CreateLoanProductTerm, UpdateLoanProductTerm } from '../../types/loan-products.types';

export class LoanProductsService {
  constructor(private readonly repo = new LoanProductsRepository()) {}

  /** Returns all products – used for admin listing */
  async getAll() {
    return this.repo.findAll();
  }

  /** Returns all active products with their active terms – used for client dropdown/form */
  async getOptions() {
    return this.repo.findAllActive();
  }

  async getById(id: string) {
    const product = await this.repo.findById(id);
    if (!product) throw notFound('Loan product not found');
    return product;
  }

  async create(data: CreateLoanProduct) {
    return this.repo.create(data);
  }

  async update(id: string, data: UpdateLoanProduct) {
    await this.getById(id); // throws if not found
    return this.repo.update(id, data);
  }

  async remove(id: string) {
    await this.getById(id); // throws if not found
    return this.repo.remove(id);
  }

  // ─── Term Management ───────────────────────────────────────────────────────

  async getTerms(productId: string) {
    await this.getById(productId);
    return this.repo.findTermsByProductId(productId);
  }

  async addTerm(productId: string, data: CreateLoanProductTerm) {
    await this.getById(productId);
    return this.repo.createTerm(productId, data);
  }

  async updateTerm(productId: string, termId: string, data: UpdateLoanProductTerm) {
    await this.getById(productId);
    const term = await this.repo.findTermById(termId);
    if (!term || term.productId !== productId) throw notFound('Term not found for this product');
    return this.repo.updateTerm(termId, data);
  }

  async removeTerm(productId: string, termId: string) {
    await this.getById(productId);
    const term = await this.repo.findTermById(termId);
    if (!term || term.productId !== productId) throw notFound('Term not found for this product');
    return this.repo.deleteTerm(termId);
  }
}
