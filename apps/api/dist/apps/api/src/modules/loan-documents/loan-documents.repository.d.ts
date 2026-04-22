import type { DocumentType } from '../../types/loan-documents.types';
import type { UploadResult } from '../../lib/s3';
export interface CreateDocumentInput extends UploadResult {
    applicationId: string;
    loanId?: string;
    type: DocumentType;
    uploadedBy: string;
    metadata?: Record<string, unknown>;
}
export declare class LoanDocumentsRepository {
    createMany(docs: CreateDocumentInput[]): Promise<{
        type: "ID" | "PROOF_OF_ADDRESS" | "BANK_STATEMENT" | "CONTRACT" | "OTHER";
        id: string;
        status: "REJECTED" | "UPLOADED" | "VERIFIED";
        applicationId: string | null;
        loanId: string | null;
        storageProvider: string;
        storageKey: string;
        fileName: string;
        mimeType: string;
        sizeBytes: number;
        checksum: string | null;
        metadata: unknown;
        uploadedBy: string;
        uploadedAt: Date;
    }[]>;
}
//# sourceMappingURL=loan-documents.repository.d.ts.map