import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  HOST: z.string().default('localhost'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:3000'),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:4200'),
  // AWS S3 (optional – only required when file uploads are used)
  AWS_REGION: z.string().default('us-east-1'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_S3_BUCKET: z.string().optional(),
  AWS_S3_BASE_URL: z.string().url().optional(), // optional CDN/custom domain
  // Email service
  EMAIL_PROVIDER: z.enum(['nodemailer', 'sendgrid', 'resend', 'smtp-dev']).default('nodemailer'),
  EMAIL_FROM: z.string().email().optional(),
  EMAIL_FROM_NAME: z.string().default('Amir Loan'),
  // Nodemailer / SMTP
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: z.preprocess((v) => (typeof v === 'string' ? v.toLowerCase() === 'true' : v), z.boolean()).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  // SendGrid
  SENDGRID_API_KEY: z.string().optional(),
  // Resend
  RESEND_API_KEY: z.string().optional(),
  // smtp.dev
  SMTPDEV_HOST: z.string().default('send.smtp.dev'),
  SMTPDEV_PORT: z.coerce.number().default(587),
  SMTPDEV_SECURE: z.preprocess((v) => (typeof v === 'string' ? v.toLowerCase() === 'true' : v), z.boolean()).default(false),
  SMTPDEV_USER: z.string().optional(),
  SMTPDEV_PASS: z.string().optional(),
  // OAuth providers (optional – only required when OAuth is used)
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  MODERATOR_ORIGIN: z.string().url().default('http://localhost:3001'),
  BACK_OFFICE_ORIGIN: z.string().url().default('http://localhost:4201'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
