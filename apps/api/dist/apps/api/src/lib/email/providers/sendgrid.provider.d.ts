import type { IEmailProvider, EmailPayload, SendResult } from '../types';
export declare class SendGridProvider implements IEmailProvider {
    constructor();
    send(payload: EmailPayload): Promise<SendResult>;
}
//# sourceMappingURL=sendgrid.provider.d.ts.map