import type { IEmailProvider, EmailPayload, SendResult } from '../types';
export declare class SmtpDevProvider implements IEmailProvider {
    private readonly transporter;
    constructor();
    send(payload: EmailPayload): Promise<SendResult>;
}
//# sourceMappingURL=smtp-dev.provider.d.ts.map