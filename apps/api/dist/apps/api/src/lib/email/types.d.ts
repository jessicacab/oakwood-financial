export interface EmailPayload {
    to: string | string[];
    subject: string;
    /** Plain-text body (at least one of html/text is required) */
    text?: string;
    /** HTML body */
    html?: string;
    /** Override the global FROM address for this specific email */
    from?: string;
}
export interface SendResult {
    messageId: string;
}
/** Every email provider must implement this contract */
export interface IEmailProvider {
    send(payload: EmailPayload): Promise<SendResult>;
}
//# sourceMappingURL=types.d.ts.map