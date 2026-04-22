import { z } from 'zod';
export declare const documentTypeSchema: z.ZodEnum<{
    ID: "ID";
    PROOF_OF_ADDRESS: "PROOF_OF_ADDRESS";
    BANK_STATEMENT: "BANK_STATEMENT";
    CONTRACT: "CONTRACT";
    OTHER: "OTHER";
}>;
export type DocumentType = z.infer<typeof documentTypeSchema>;
export declare const documentStatusSchema: z.ZodEnum<{
    REJECTED: "REJECTED";
    UPLOADED: "UPLOADED";
    VERIFIED: "VERIFIED";
}>;
export type DocumentStatus = z.infer<typeof documentStatusSchema>;
export declare const loanDocumentSchema: z.ZodObject<{
    id: z.ZodString;
    loanId: z.ZodNullable<z.ZodString>;
    applicationId: z.ZodNullable<z.ZodString>;
    type: z.ZodEnum<{
        ID: "ID";
        PROOF_OF_ADDRESS: "PROOF_OF_ADDRESS";
        BANK_STATEMENT: "BANK_STATEMENT";
        CONTRACT: "CONTRACT";
        OTHER: "OTHER";
    }>;
    storageProvider: z.ZodString;
    storageKey: z.ZodString;
    fileName: z.ZodString;
    mimeType: z.ZodString;
    sizeBytes: z.ZodNumber;
    checksum: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<{
        REJECTED: "REJECTED";
        UPLOADED: "UPLOADED";
        VERIFIED: "VERIFIED";
    }>;
    metadata: z.ZodNullable<z.ZodUnknown>;
    uploadedBy: z.ZodString;
    uploadedAt: z.ZodDate;
}, z.core.$strip>;
export type LoanDocument = z.infer<typeof loanDocumentSchema>;
export declare const documentUploadMetaSchema: z.ZodObject<{
    type: z.ZodDefault<z.ZodEnum<{
        ID: "ID";
        PROOF_OF_ADDRESS: "PROOF_OF_ADDRESS";
        BANK_STATEMENT: "BANK_STATEMENT";
        CONTRACT: "CONTRACT";
        OTHER: "OTHER";
    }>>;
}, z.core.$strip>;
export type DocumentUploadMeta = z.infer<typeof documentUploadMetaSchema>;
//# sourceMappingURL=loan-documents.types.d.ts.map