/**
 * Nodemailer provider — works with any SMTP server:
 *   - Mailtrap (dev)
 *   - Gmail (app password)
 *   - AWS SES (SMTP interface)
 *   - Any self-hosted SMTP
 *
 * Required env vars:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 * Optional:
 *   SMTP_SECURE  (default: true when port 465, false otherwise)
 *
 * Install: npm install nodemailer @types/nodemailer
 */
import nodemailer from 'nodemailer';
import type { IEmailProvider, EmailPayload, SendResult } from '../types';
import { env } from '../../../config/env';

export class NodemailerProvider implements IEmailProvider {
  private readonly transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE ?? env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  async send(payload: EmailPayload): Promise<SendResult> {
    const info = await this.transporter.sendMail({
      from: payload.from ?? `"${env.EMAIL_FROM_NAME}" <${env.EMAIL_FROM}>`,
      to: Array.isArray(payload.to) ? payload.to.join(', ') : payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });

    return { messageId: info.messageId };
  }
}
