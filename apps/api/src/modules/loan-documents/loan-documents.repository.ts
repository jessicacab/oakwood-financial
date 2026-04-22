import { eq, desc } from 'drizzle-orm';
import { db } from '../../db';
import { loanDocuments } from '../../db/schema/loan-documents.schema';
import type { DocumentType } from '../../types/loan-documents.types';
import type { UploadResult } from '../../lib/s3';

export interface CreateDocumentInput extends UploadResult {
  applicationId: string;
  loanId?: string;
  type: DocumentType;
  uploadedBy: string;
  metadata?: Record<string, unknown>;
}

export class LoanDocumentsRepository {
  async findByApplicationId(applicationId: string) {
    return db
      .select()
      .from(loanDocuments)
      .where(eq(loanDocuments.applicationId, applicationId))
      .orderBy(desc(loanDocuments.uploadedAt));
  }

  async createOne(doc: CreateDocumentInput) {
    const [row] = await db
      .insert(loanDocuments)
      .values({
        applicationId: doc.applicationId,
        loanId: doc.loanId ?? null,
        type: doc.type,
        storageProvider: 'S3',
        storageKey: doc.storageKey,
        fileName: doc.fileName,
        mimeType: doc.mimeType,
        sizeBytes: doc.sizeBytes,
        checksum: doc.checksum,
        status: 'UPLOADED' as const,
        metadata: doc.metadata ?? null,
        uploadedBy: doc.uploadedBy,
      })
      .returning();
    return row;
  }

  async createMany(docs: CreateDocumentInput[]) {
    if (docs.length === 0) return [];

    return db
      .insert(loanDocuments)
      .values(
        docs.map((d) => ({
          applicationId: d.applicationId,
          loanId: d.loanId ?? null,
          type: d.type,
          storageProvider: 'S3',
          storageKey: d.storageKey,
          fileName: d.fileName,
          mimeType: d.mimeType,
          sizeBytes: d.sizeBytes,
          checksum: d.checksum,
          status: 'UPLOADED' as const,
          metadata: d.metadata ?? null,
          uploadedBy: d.uploadedBy,
        })),
      )
      .returning();
  }
}
