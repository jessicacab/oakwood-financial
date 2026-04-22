import type { IEmailProvider, EmailPayload, SendResult } from '../types';
export declare class ResendProvider implements IEmailProvider {
    private readonly client;
    constructor();
    send(payload: EmailPayload): Promise<SendResult>;
}
//# sourceMappingURL=resend.provider.d.ts.map