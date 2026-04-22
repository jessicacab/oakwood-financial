/** Oakwood branded email shell — wrap any content block in this */
export function baseTemplate(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Oakwood</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f4f1eb;font-family:'Segoe UI',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1eb;padding:40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0"
               style="max-width:560px;width:100%;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.07);">

          <!-- HEADER -->
          <tr>
            <td style="background-color:#1a1a1a;padding:32px 40px;text-align:center;">
              <span style="font-size:28px;font-weight:700;letter-spacing:2px;color:#c9a96e;font-family:'Georgia',serif;">
                OAKWOOD
              </span>
              <p style="margin:6px 0 0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#888888;">
                Financial Services
              </p>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:40px 40px 32px;">
              ${content}
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color:#f9f7f3;border-top:1px solid #ede9e1;padding:24px 40px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#999999;line-height:1.6;">
                © ${new Date().getFullYear()} Oakwood Financial Services. All rights reserved.<br/>
                This email was sent to you because you have an account with us.<br/>
                If you did not request this, please ignore this email or
                <a href="#" style="color:#c9a96e;text-decoration:none;">contact support</a>.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
