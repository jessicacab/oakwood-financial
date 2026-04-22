import type { IEmailProvider, EmailPayload, SendResult } from './types';
import { env } from '../../config/env';
import { otpTemplate } from './templates/otp.template';
import { welcomeTemplate } from './templates/welcome.template';
import { loanStatusTemplate, loanApplicationReceivedTemplate } from './templates/loan-status.template';
import { passwordResetTemplate } from './templates/password-reset.template';

export class EmailService {
  private readonly provider: IEmailProvider;

  constructor(provider?: IEmailProvider) {
    if (provider) {
      this.provider = provider;
      return;
    }
    this.provider = EmailService.resolveProvider();
  }

  send(payload: EmailPayload): Promise<SendResult> {
    return this.provider.send(payload);
  }

  // ─── Emails ───────────────────────────────────────────────────────────────

  sendOtp(
    to: string,
    name: string,
    otp: string,
    options?: { expiresInMinutes?: number; purpose?: string },
  ): Promise<SendResult> {
    const { html, text } = otpTemplate({ name, otp, ...options });
    return this.send({ to, subject: 'Your Oakwood verification code', html, text });
  }

  sendWelcome(to: string, name: string): Promise<SendResult> {
    const { html, text } = welcomeTemplate(name);
    return this.send({ to, subject: `Welcome to Oakwood, ${name}!`, html, text });
  }

  sendLoanApplicationReceived(
    to: string,
    name: string,
    applicationId: string,
  ): Promise<SendResult> {
    const { html, text } = loanApplicationReceivedTemplate(name, applicationId);
    return this.send({ to, subject: 'Your loan application was received', html, text });
  }

  sendLoanStatusUpdate(
    to: string,
    name: string,
    applicationId: string,
    status: string,
  ): Promise<SendResult> {
    const { html, text } = loanStatusTemplate(name, applicationId, status);
    return this.send({ to, subject: `Loan application ${status.toLowerCase()}`, html, text });
  }

  sendPasswordReset(
    to: string,
    name: string,
    resetUrl: string,
    expiresInHours?: number,
  ): Promise<SendResult> {
    const { html, text } = passwordResetTemplate(name, resetUrl, expiresInHours);
    return this.send({ to, subject: 'Reset your Oakwood password', html, text });
  }

  // ─── Private ──────────────────────────────────────────────────────────────

  private static resolveProvider(): IEmailProvider {
    const selected = env.EMAIL_PROVIDER ?? 'smtp-dev';

    switch (selected) {
      case 'sendgrid': {
        const { SendGridProvider } = require('./providers/sendgrid.provider');
        return new SendGridProvider();
      }
      case 'resend': {
        
        const { ResendProvider } = require('./providers/resend.provider');
        return new ResendProvider();
      }
      case 'smtp-dev': {
        console.log('Using smtp.dev email provider');
        const { SmtpDevProvider } = require('./providers/smtp-dev.provider');
        return new SmtpDevProvider();
      }
      case 'nodemailer':
      default: {
        const { NodemailerProvider } = require('./providers/nodemailer.provider');
        return new NodemailerProvider();
      }
    }
  }
}

/** Singleton — import this anywhere in the app */
export const emailService = new EmailService();
