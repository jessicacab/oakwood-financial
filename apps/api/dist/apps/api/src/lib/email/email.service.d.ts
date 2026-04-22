import type { IEmailProvider, EmailPayload, SendResult } from './types';
export declare class EmailService {
    private readonly provider;
    constructor(provider?: IEmailProvider);
    send(payload: EmailPayload): Promise<SendResult>;
    sendOtp(to: string, name: string, otp: string, options?: {
        expiresInMinutes?: number;
        purpose?: string;
    }): Promise<SendResult>;
    sendWelcome(to: string, name: string): Promise<SendResult>;
    sendLoanApplicationReceived(to: string, name: string, applicationId: string): Promise<SendResult>;
    sendLoanStatusUpdate(to: string, name: string, applicationId: string, status: string): Promise<SendResult>;
    sendPasswordReset(to: string, name: string, resetUrl: string, expiresInHours?: number): Promise<SendResult>;
    private static resolveProvider;
}
/** Singleton — import this anywhere in the app */
export declare const emailService: EmailService;
//# sourceMappingURL=email.service.d.ts.map