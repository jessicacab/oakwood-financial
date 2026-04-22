import { z } from 'zod';

export const documentTypeSchema = z.enum([
  'ID',
  'PROOF_OF_ADDRESS',
  'BANK_STATEMENT',
  'CONTRACT',
  'OTHER',
]);

export type DocumentType = z.infer<typeof documentTypeSchema>;

export const documentStatusSchema = z.enum(['UPLOADED', 'VERIFIED', 'REJECTED']);
export type DocumentStatus = z.infer<typeof documentStatusSchema>;

export const loanDocumentSchema = z.object({
  id: z.string(),
  loanId: z.string().nullable(),
  applicationId: z.string().nullable(),
  type: documentTypeSchema,
  storageProvider: z.string(),
  storageKey: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int(),
  checksum: z.string().nullable(),
  status: documentStatusSchema,
  metadata: z.unknown().nullable(),
  uploadedBy: z.string(),
  uploadedAt: z.date(),
});

export type LoanDocument = z.infer<typeof loanDocumentSchema>;

// Shape of each file entry the client sends alongside the application
export const documentUploadMetaSchema = z.object({
  type: documentTypeSchema.default('OTHER'),
});

export type DocumentUploadMeta = z.infer<typeof documentUploadMetaSchema>;
