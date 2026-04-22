/**
 * smtp.dev provider  (https://send.smtp.dev)
 *
 * Required env vars:
 *   SMTPDEV_USER, SMTPDEV_PASS
 * Optional:
 *   SMTPDEV_HOST  (default: send.smtp.dev)
 *   SMTPDEV_PORT  (default: 587)
 *   SMTPDEV_SECURE (default: false)
 *
 * Install: npm install nodemailer @types/nodemailer
 */
import nodemailer from 'nodemailer';
import type { IEmailProvider, EmailPayload, SendResult } from '../types';
import { env } from '../../../config/env';

export class SmtpDevProvider implements IEmailProvider {
  private readonly transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTPDEV_HOST,
      port: env.SMTPDEV_PORT,
      secure: env.SMTPDEV_SECURE ?? false,
      auth: {
        user: env.SMTPDEV_USER,
        pass: env.SMTPDEV_PASS,
      },
    });
  }

  async send(payload: EmailPayload): Promise<SendResult> {

    console.log('Sending email via smtp.dev with payload:', payload);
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
