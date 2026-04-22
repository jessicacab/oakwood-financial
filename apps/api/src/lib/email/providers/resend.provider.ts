/**
 * Resend provider  (https://resend.com)
 *
 * Required env vars:
 *   RESEND_API_KEY
 *
 * Install: npm install resend
 */
import { Resend } from 'resend';
import type { CreateEmailOptions } from 'resend';
import type { IEmailProvider, EmailPayload, SendResult } from '../types';
import { env } from '../../../config/env';

export class ResendProvider implements IEmailProvider {
  private readonly client: Resend;

  constructor() {
    this.client = new Resend(env.RESEND_API_KEY);
  }

  async send(payload: EmailPayload): Promise<SendResult> {
    // Resend's SDK uses a discriminated union that requires at least one of
    // html | text | react. We always provide html (falling back to text) so
    // the cast to CreateEmailOptions is safe.
    const options = {
      from: payload.from ?? env.EMAIL_FROM ?? `${env.EMAIL_FROM_NAME} <onboarding@resend.dev>`,
      to: Array.isArray(payload.to) ? payload.to : [payload.to],
      subject: payload.subject,
      html: payload.html ?? payload.text ?? '',
      ...(payload.text ? { text: payload.text } : {}),
    } as CreateEmailOptions;

    const { data, error } = await this.client.emails.send(options);

    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }

    return { messageId: data!.id };
  }
}
