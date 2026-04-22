import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env';
import crypto from 'crypto';
import path from 'path';

export const s3 = new S3Client({
  region: env.AWS_REGION,
  credentials:
    env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: env.AWS_ACCESS_KEY_ID,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        }
      : undefined,
});

const MIME_BY_EXT: Record<string, string> = {
  '.pdf':  'application/pdf',
  '.doc':  'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls':  'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt':  'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.webp': 'image/webp',
  '.txt':  'text/plain',
  '.csv':  'text/csv',
};

export function resolveMimeType(mimeType: string, originalName: string): string {
  if (mimeType && mimeType !== 'application/octet-stream') return mimeType;
  const ext = path.extname(originalName).toLowerCase();
  return MIME_BY_EXT[ext] ?? 'application/octet-stream';
}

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

export async function uploadToS3(input: UploadInput): Promise<UploadResult> {
  if (!env.AWS_S3_BUCKET) {
    throw new Error('S3 upload is not configured: AWS_S3_BUCKET is missing.');
  }

  const resolvedMime = resolveMimeType(input.mimeType, input.originalName);
  const ext = path.extname(input.originalName);
  const checksum = crypto.createHash('md5').update(input.buffer).digest('hex');
  const uniqueId = crypto.randomUUID();
  const folder = input.folder ? `${input.folder}/` : '';
  const storageKey = `${folder}${uniqueId}${ext}`;

  const upload = new Upload({
    client: s3,
    params: {
      Bucket: env.AWS_S3_BUCKET!,
      Key: storageKey,
      Body: input.buffer,
      ContentType: resolvedMime,
      Metadata: {
        originalName: input.originalName,
        checksum,
      },
    },
  });

  await upload.done();

  const base = env.AWS_S3_BASE_URL
    ? env.AWS_S3_BASE_URL.replace(/\/$/, '')
    : `https://${env.AWS_S3_BUCKET!}.s3.${env.AWS_REGION}.amazonaws.com`;

  return {
    storageKey,
    storageUrl: `${base}/${storageKey}`,
    fileName: input.originalName,
    mimeType: resolvedMime,
    sizeBytes: input.buffer.byteLength,
    checksum,
  };
}

export async function generatePresignedUrl(
  storageKey: string,
  expiresInSeconds = 3600,
): Promise<string | null> {
  if (!env.AWS_S3_BUCKET) return null;
  const command = new GetObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: storageKey,
  });
  return getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
}
