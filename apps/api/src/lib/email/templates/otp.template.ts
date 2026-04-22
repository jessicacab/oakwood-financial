import { baseTemplate } from './base.template';

export interface OtpTemplateData {
  name: string;
  otp: string;
  /** Minutes until the OTP expires (default 10) */
  expiresInMinutes?: number;
  /** Purpose label shown in the email e.g. "sign in", "verify your email" */
  purpose?: string;
}

export function otpTemplate(data: OtpTemplateData): { html: string; text: string } {
  const expires = data.expiresInMinutes ?? 10;
  const purpose = data.purpose ?? 'verify your identity';

  // Split OTP into individual digits for the styled boxes
  const digitBoxes = data.otp
    .split('')
    .map(
      (d) =>
        `<td style="padding:0 4px;">
          <span style="display:inline-block;width:44px;height:52px;line-height:52px;text-align:center;
                       background-color:#f4f1eb;border:1.5px solid #ddd8cc;border-radius:8px;
                       font-size:28px;font-weight:700;color:#1a1a1a;letter-spacing:0;">
            ${d}
          </span>
        </td>`,
    )
    .join('');

  const html = baseTemplate(`
    <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1a1a1a;">
      Your verification code
    </h2>
    <p style="margin:0 0 28px;font-size:15px;color:#666666;line-height:1.6;">
      Hi ${data.name}, use the code below to ${purpose}.
      It expires in <strong>${expires} minutes</strong>.
    </p>

    <!-- OTP digit boxes -->
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 28px;">
      <tr>${digitBoxes}</tr>
    </table>

    <!-- Divider -->
    <hr style="border:none;border-top:1px solid #ede9e1;margin:0 0 24px;" />

    <!-- Warning -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        <td width="24" valign="top" style="padding-top:2px;">
          <span style="font-size:18px;">⚠️</span>
        </td>
        <td style="padding-left:8px;">
          <p style="margin:0;font-size:13px;color:#999999;line-height:1.6;">
            Never share this code with anyone. Oakwood will
            <strong>never</strong> ask for your OTP over the phone or email.
          </p>
        </td>
      </tr>
    </table>
  `);

  const text = [
    `Hi ${data.name},`,
    ``,
    `Your Oakwood verification code is: ${data.otp}`,
    ``,
    `This code expires in ${expires} minutes.`,
    ``,
    `If you did not request this code, please ignore this email.`,
    ``,
    `— Oakwood Financial Services`,
  ].join('\n');

  return { html, text };
}
