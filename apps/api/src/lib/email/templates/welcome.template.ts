import { baseTemplate } from './base.template';

export function welcomeTemplate(name: string): { html: string; text: string } {
  const html = baseTemplate(`
    <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1a1a1a;">
      Welcome to Oakwood, ${name}!
    </h2>
    <p style="margin:0 0 24px;font-size:15px;color:#666666;line-height:1.6;">
      We're glad to have you on board. Your account is ready — you can now
      browse our loan products and start an application whenever you're ready.
    </p>
    <a href="#"
       style="display:inline-block;padding:14px 32px;background-color:#c9a96e;
              color:#ffffff;text-decoration:none;border-radius:8px;
              font-size:15px;font-weight:600;letter-spacing:0.5px;">
      Get Started
    </a>
  `);

  const text = [
    `Welcome to Oakwood, ${name}!`,
    ``,
    `Your account is ready. Log in to browse loan products and start an application.`,
    ``,
    `— Oakwood Financial Services`,
  ].join('\n');

  return { html, text };
}
