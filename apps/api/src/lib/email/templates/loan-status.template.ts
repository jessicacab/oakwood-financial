import { baseTemplate } from './base.template';

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; icon: string; message: string }
> = {
  SUBMITTED: {
    label: 'Submitted',
    color: '#1a6ab1',
    bg: '#e8f1fb',
    icon: '📋',
    message: 'Your application has been submitted and is awaiting review by our team.',
  },
  IN_REVIEW: {
    label: 'In Review',
    color: '#a16b00',
    bg: '#fdf3dc',
    icon: '🔍',
    message: 'Our team is currently reviewing your application. We will be in touch soon.',
  },
  APPROVED: {
    label: 'Approved',
    color: '#1a7a4a',
    bg: '#e6f7ee',
    icon: '✅',
    message: 'Congratulations! Your loan application has been approved.',
  },
  REJECTED: {
    label: 'Rejected',
    color: '#b91c1c',
    bg: '#fde8e8',
    icon: '❌',
    message:
      'Unfortunately, your application was not approved at this time. Please contact us if you have questions.',
  },
};

const DEFAULT_STATUS = {
  label: 'Updated',
  color: '#555555',
  bg: '#f0f0f0',
  icon: '📬',
  message: 'Your loan application status has been updated.',
};

export function loanStatusTemplate(
  name: string,
  applicationId: string,
  status: string,
): { html: string; text: string } {
  const cfg = STATUS_CONFIG[status] ?? DEFAULT_STATUS;

  const html = baseTemplate(`
    <h2 style="margin:0 0 20px;font-size:22px;font-weight:700;color:#1a1a1a;">
      Application Update
    </h2>

    <!-- Status badge -->
    <table role="presentation" cellpadding="0" cellspacing="0"
           style="margin:0 0 24px;background-color:${cfg.bg};border-radius:8px;width:100%;">
      <tr>
        <td style="padding:16px 20px;">
          <span style="font-size:22px;">${cfg.icon}</span>
          <span style="margin-left:10px;font-size:16px;font-weight:700;color:${cfg.color};">
            ${cfg.label}
          </span>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 12px;font-size:15px;color:#666666;line-height:1.6;">
      Hi ${name},
    </p>
    <p style="margin:0 0 24px;font-size:15px;color:#666666;line-height:1.6;">
      ${cfg.message}
    </p>

    <!-- Application ID pill -->
    <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#999999;">
      Application Reference
    </p>
    <p style="margin:0 0 28px;font-size:14px;font-weight:600;color:#1a1a1a;
              background-color:#f4f1eb;display:inline-block;padding:8px 16px;border-radius:6px;">
      ${applicationId}
    </p>
  `);

  const text = [
    `Hi ${name},`,
    ``,
    `Your loan application (${applicationId}) status has been updated to: ${cfg.label}`,
    ``,
    cfg.message,
    ``,
    `— Oakwood Financial Services`,
  ].join('\n');

  return { html, text };
}

export function loanApplicationReceivedTemplate(
  name: string,
  applicationId: string,
): { html: string; text: string } {
  return loanStatusTemplate(name, applicationId, 'SUBMITTED');
}
