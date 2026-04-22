import type { IEmailProvider, EmailPayload, SendResult } from '../types';
export declare class NodemailerProvider implements IEmailProvider {
    private readonly transporter;
    constructor();
    send(payload: EmailPayload): Promise<SendResult>;
}
//# sourceMappingURL=nodemailer.provider.d.ts.map