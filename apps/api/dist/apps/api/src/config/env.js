"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var env_exports = {};
__export(env_exports, {
  env: () => env
});
module.exports = __toCommonJS(env_exports);
var import_zod = require("zod");
const envSchema = import_zod.z.object({
  NODE_ENV: import_zod.z.enum(["development", "production", "test"]).default("development"),
  HOST: import_zod.z.string().default("localhost"),
  PORT: import_zod.z.coerce.number().default(3e3),
  DATABASE_URL: import_zod.z.string().url(),
  BETTER_AUTH_SECRET: import_zod.z.string().min(32),
  BETTER_AUTH_URL: import_zod.z.string().url().default("http://localhost:3000"),
  CLIENT_ORIGIN: import_zod.z.string().url().default("http://localhost:4200"),
  // AWS S3 (optional – only required when file uploads are used)
  AWS_REGION: import_zod.z.string().default("us-east-1"),
  AWS_ACCESS_KEY_ID: import_zod.z.string().optional(),
  AWS_SECRET_ACCESS_KEY: import_zod.z.string().optional(),
  AWS_S3_BUCKET: import_zod.z.string().optional(),
  AWS_S3_BASE_URL: import_zod.z.string().url().optional(),
  // optional CDN/custom domain
  // Email service
  EMAIL_PROVIDER: import_zod.z.enum(["nodemailer", "sendgrid", "resend", "smtp-dev"]).default("nodemailer"),
  EMAIL_FROM: import_zod.z.string().email().optional(),
  EMAIL_FROM_NAME: import_zod.z.string().default("Amir Loan"),
  // Nodemailer / SMTP
  SMTP_HOST: import_zod.z.string().optional(),
  SMTP_PORT: import_zod.z.coerce.number().default(587),
  SMTP_SECURE: import_zod.z.preprocess((v) => typeof v === "string" ? v.toLowerCase() === "true" : v, import_zod.z.boolean()).optional(),
  SMTP_USER: import_zod.z.string().optional(),
  SMTP_PASS: import_zod.z.string().optional(),
  // SendGrid
  SENDGRID_API_KEY: import_zod.z.string().optional(),
  // Resend
  RESEND_API_KEY: import_zod.z.string().optional(),
  // smtp.dev
  SMTPDEV_HOST: import_zod.z.string().default("send.smtp.dev"),
  SMTPDEV_PORT: import_zod.z.coerce.number().default(587),
  SMTPDEV_SECURE: import_zod.z.preprocess((v) => typeof v === "string" ? v.toLowerCase() === "true" : v, import_zod.z.boolean()).default(false),
  SMTPDEV_USER: import_zod.z.string().optional(),
  SMTPDEV_PASS: import_zod.z.string().optional(),
  // OAuth providers (optional – only required when OAuth is used)
  GITHUB_CLIENT_ID: import_zod.z.string().optional(),
  GITHUB_CLIENT_SECRET: import_zod.z.string().optional(),
  GOOGLE_CLIENT_ID: import_zod.z.string().optional(),
  GOOGLE_CLIENT_SECRET: import_zod.z.string().optional(),
  MODERATOR_ORIGIN: import_zod.z.string().url().default("http://localhost:3001"),
  BACK_OFFICE_ORIGIN: import_zod.z.string().url().default("http://localhost:4201")
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("\u274C Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}
const env = parsed.data;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  env
});
//# sourceMappingURL=env.js.map
