import { LoanApplicationsRepository } from './loan-applications.repository';
import { LoanDocumentsRepository } from '../loan-documents/loan-documents.repository';
import { LoanProductsRepository } from '../loan-products/loan-products.repository';
import { uploadToS3, generatePresignedUrl } from '../../lib/s3';
import { notFound, badRequest, forbidden } from '../../lib/errors';
import { db } from '../../db';
import { userLoans } from '../../db/schema/user-loans.schema';
import { loanInstallments } from '../../db/schema/loan-installments.schema';
import { loanApplications } from '../../db/schema/loan-applications.schema';
import { calculateAmortizationSchedule } from '../../lib/amortization';
import { generateLoanNumber } from '../../lib/generate-number';
import { eq } from 'drizzle-orm';
import type {
  CreateLoanApplication,
  UpdateLoanApplication,
  ApplicationStatus,
  CreateNote,
} from '../../types/loan-applications.types';
import type { DocumentType } from '../../types/loan-documents.types';

export interface FileUploadInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  documentType: DocumentType;
}


export class LoanApplicationsService {
  constructor(
    private readonly repo = new LoanApplicationsRepository(),
    private readonly docsRepo = new LoanDocumentsRepository(),
    private readonly productsRepo = new LoanProductsRepository(),
  ) {}

  /** All applications – for admin/officer view */
  async getAll() {
    return this.repo.findAll();
  }

  /** Applications belonging to a specific borrower */
  async getByUser(userId: string) {
    return this.repo.findByUser(userId);
  }

  async getById(id: string) {
    const app = await this.repo.findById(id);
    if (!app) throw notFound();
    return app;
  }

  /** Borrower creates a new application + optionally uploads documents */
  async create(
    userId: string,
    data: CreateLoanApplication,
    files: FileUploadInput[] = [],
  ) {
    // ── Business rule validation ────────────────────────────────────────────
    const product = await this.productsRepo.findById(data.productId);
    if (!product) throw badRequest('Loan product not found');

    const term = await this.productsRepo.findTermById(data.termId);
    if (!term || term.productId !== data.productId) {
      throw badRequest('Selected term does not belong to the chosen product');
    }
    if (!term.isActive) throw badRequest('Selected term is no longer active');

    const amount = Number(data.requestedAmount);
    const min = Number(product.minAmount);
    const max = Number(product.maxAmount);
    if (amount < min || amount > max) {
      throw badRequest(
        `Requested amount must be between ${min} and ${max} for this product`,
      );
    }
    // ────────────────────────────────────────────────────────────────────────

    const application = await this.repo.create(userId, data);

    if (files.length > 0) {
      const uploads = await Promise.all(
        files.map((f) =>
          uploadToS3({
            buffer: f.buffer,
            originalName: f.originalName,
            mimeType: f.mimeType,
            folder: `loan-applications/${application.id}`,
          }),
        ),
      );

      await this.docsRepo.createMany(
        uploads.map((result, i) => ({
          ...result,
          applicationId: application.id,
          type: files[i].documentType,
          uploadedBy: userId,
        })),
      );
    }

    return application;
  }

  /** Borrower edits a DRAFT application */
  async update(id: string, data: UpdateLoanApplication) {
    const app = await this.getById(id);
    if (app.status !== 'DRAFT') {
      throw badRequest('Only DRAFT applications can be edited');
    }
    return this.repo.update(id, data);
  }

  /** Officer transitions the status */
  async updateStatus(id: string, status: ApplicationStatus) {
    const app = await this.getById(id);

    if (app.status === 'APPROVED') {
      throw badRequest('Approved applications cannot have their status changed');
    }

    // For APPROVED: validate prerequisites first, then do everything atomically
    if (status === 'APPROVED') {
      const [term, product] = await Promise.all([
        this.productsRepo.findTermById(app.termId),
        this.productsRepo.findById(app.productId),
      ]);

      if (!term) throw badRequest('Loan term not found for this application');
      if (!product) throw badRequest('Loan product not found for this application');

      const loanNumber = await generateLoanNumber();
      const startDate  = new Date();
      const schedule   = calculateAmortizationSchedule(
        Number(app.requestedAmount),   // still safe — read before tx
        Number(term.interestRate),
        term.termMonths,
        startDate,
      );

      // Single transaction: update application status + create loan + installments
      return db.transaction(async (tx) => {
        // 1. Approve the application
        const [updatedApp] = await tx
          .update(loanApplications)
          .set({ status: 'APPROVED', decidedAt: new Date() })
          .where(eq(loanApplications.id, id))
          .returning();

        // 2. Create the loan as ACTIVE immediately
        //    updatedApp.userId is the actual user UUID (raw column from loanApplications)
        const [loan] = await tx
          .insert(userLoans)
          .values({
            userId:               updatedApp.userId,
            loanNumber,
            applicationId:        id,
            productId:            updatedApp.productId,
            principalAmount:      String(updatedApp.requestedAmount),
            currency:             product.currency,
            termMonths:           term.termMonths,
            interestRate:         String(term.interestRate),
            originationFee:       String(product.originationFee),
            fixedMonthlyPayment: String(schedule[0].totalDue),
            status:               'ACTIVE',
            startDate,
            disbursedAt:          startDate,
            outstandingPrincipal: String(updatedApp.requestedAmount),
            outstandingInterest:  '0',
            outstandingFees:      '0',
          })
          .returning();

        // 3. Insert all installments
        await tx.insert(loanInstallments).values(
          schedule.map((row) => ({
            loanId:             loan.id,
            installmentNumber:  row.installmentNumber,
            dueDate:            row.dueDate,
            principalDue:       row.principalDue,
            interestDue:        row.interestDue,
            feesDue:            row.feesDue,
            totalDue:           row.totalDue,
            status:             'UPCOMING' as const,
          })),
        );

        // 4. Stamp nextDueDate from the first installment
        await tx
          .update(userLoans)
          .set({ nextDueDate: schedule[0].dueDate, updatedAt: new Date() })
          .where(eq(userLoans.id, loan.id));

        return updatedApp;
      });
    }

    return this.repo.updateStatus(id, status);
  }

  /** Only DRAFT applications can be deleted */
  async remove(id: string) {
    const app = await this.getById(id);
    if (app.status !== 'DRAFT') {
      throw badRequest('Only DRAFT applications can be deleted');
    }
    return this.repo.remove(id);
  }

  /** List documents for an application — admin, no ownership check */
  async getDocuments(applicationId: string) {
    const app = await this.repo.findById(applicationId);
    if (!app) throw notFound();
    const docs = await this.docsRepo.findByApplicationId(applicationId);
    return Promise.all(
      docs.map(async (doc) => ({
        ...doc,
        signedUrl: await generatePresignedUrl(doc.storageKey),
      })),
    );
  }

  /** List documents for an application — client, enforces ownership */
  async getMyDocuments(applicationId: string, userId: string) {
    const app = await this.repo.findById(applicationId);
    if (!app) throw notFound();
    if (app.ownerId !== userId) throw forbidden();
    const docs = await this.docsRepo.findByApplicationId(applicationId);
    return Promise.all(
      docs.map(async (doc) => ({
        ...doc,
        signedUrl: await generatePresignedUrl(doc.storageKey),
      })),
    );
  }

  /** Upload a single document to an existing application */
  async uploadDocument(applicationId: string, userId: string, file: FileUploadInput) {
    const app = await this.repo.findById(applicationId);
    if (!app) throw notFound();
    if (app.ownerId !== userId) throw forbidden();

    const result = await uploadToS3({
      buffer: file.buffer,
      originalName: file.originalName,
      mimeType: file.mimeType,
      folder: `loan-applications/${applicationId}`,
    });

    const doc = await this.docsRepo.createOne({
      ...result,
      applicationId,
      type: file.documentType,
      uploadedBy: userId,
    });

    return { ...doc, signedUrl: await generatePresignedUrl(doc.storageKey) };
  }

  /** Get all notes for an application (admin — all visibility) */
  async getNotes(applicationId: string) {
    await this.getById(applicationId);
    return this.repo.findNotes(applicationId);
  }

  /** Get CUSTOMER-visible notes only (client-facing) */
  async getClientNotes(applicationId: string) {
    await this.getById(applicationId);
    return this.repo.findNotes(applicationId, 'CUSTOMER');
  }

  /** Add a note to an application */
  async addNote(applicationId: string, authorId: string, data: CreateNote) {
    await this.getById(applicationId);
    return this.repo.addNote(applicationId, authorId, data.content, data.visibility);
  }
}
