export interface OtpTemplateData {
    name: string;
    otp: string;
    /** Minutes until the OTP expires (default 10) */
    expiresInMinutes?: number;
    /** Purpose label shown in the email e.g. "sign in", "verify your email" */
    purpose?: string;
}
export declare function otpTemplate(data: OtpTemplateData): {
    html: string;
    text: string;
};
//# sourceMappingURL=otp.template.d.ts.map