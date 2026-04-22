import { UsersRepository } from './users.repository';
import { LoanApplicationsRepository } from '../loan-applications/loan-applications.repository';
import { notFound } from '../../lib/errors';

export class UsersService {
  constructor(
    private readonly repo = new UsersRepository(),
    private readonly appsRepo = new LoanApplicationsRepository(),
  ) {}

  async getAll() {
    return this.repo.findAll();
  }

  async getById(id: string) {
    const found = await this.repo.findById(id);
    if (!found) throw notFound('User not found');
    const comments = await this.repo.findNotesByUser(id);
    return { ...found, comments };
  }

  async getApplicationsByUser(userId: string) {
    await this.getById(userId); // ensure user exists
    return this.appsRepo.findByUser(userId);
  }
}
