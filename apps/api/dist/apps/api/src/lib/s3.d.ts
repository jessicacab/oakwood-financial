import { S3Client } from '@aws-sdk/client-s3';
export declare const s3: S3Client;
export interface UploadInput {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    folder?: string;
}
export interface UploadResult {
    storageKey: string;
    storageUrl: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    checksum: string;
}
export declare function uploadToS3(input: UploadInput): Promise<UploadResult>;
//# sourceMappingURL=s3.d.ts.map