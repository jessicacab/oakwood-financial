/**
 * SendGrid provider
 *
 * Required env vars:
 *   SENDGRID_API_KEY
 *
 * Install: npm install @sendgrid/mail
 */
import sgMail from '@sendgrid/mail';
import type { IEmailProvider, EmailPayload, SendResult } from '../types';
import { env } from '../../../config/env';

export class SendGridProvider implements IEmailProvider {
  constructor() {
    sgMail.setApiKey(env.SENDGRID_API_KEY!);
  }

  async send(payload: EmailPayload): Promise<SendResult> {
    const [response] = await sgMail.send({
      from: payload.from ?? `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM}>`,
      to: payload.to,
      subject: payload.subject,
      text: payload.text ?? "",
      html: payload.html,
    });

    // SendGrid returns the message-id in the x-message-id header
    const messageId =
      (response.headers as Record<string, string>)['x-message-id'] ?? 'unknown';

    return { messageId };
  }
}
