"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var password_reset_template_exports = {};
__export(password_reset_template_exports, {
  passwordResetTemplate: () => passwordResetTemplate
});
module.exports = __toCommonJS(password_reset_template_exports);
var import_base = require("./base.template");
function passwordResetTemplate(name, resetUrl, expiresInHours = 1) {
  const html = (0, import_base.baseTemplate)(`
    <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1a1a1a;">
      Reset your password
    </h2>
    <p style="margin:0 0 24px;font-size:15px;color:#666666;line-height:1.6;">
      Hi ${name}, we received a request to reset the password for your Oakwood account.
      Click the button below \u2014 the link expires in <strong>${expiresInHours} hour${expiresInHours !== 1 ? "s" : ""}</strong>.
    </p>

    <a href="${resetUrl}"
       style="display:inline-block;padding:14px 32px;background-color:#1a1a1a;
              color:#ffffff;text-decoration:none;border-radius:8px;
              font-size:15px;font-weight:600;letter-spacing:0.5px;">
      Reset Password
    </a>

    <p style="margin:24px 0 0;font-size:13px;color:#999999;line-height:1.6;">
      Or copy and paste this link into your browser:<br/>
      <a href="${resetUrl}" style="color:#c9a96e;word-break:break-all;">${resetUrl}</a>
    </p>

    <hr style="border:none;border-top:1px solid #ede9e1;margin:24px 0;" />

    <p style="margin:0;font-size:13px;color:#999999;line-height:1.6;">
      If you did not request a password reset, you can safely ignore this email.
      Your password will not be changed.
    </p>
  `);
  const text = [
    `Hi ${name},`,
    ``,
    `Reset your Oakwood password using the link below.`,
    `The link expires in ${expiresInHours} hour${expiresInHours !== 1 ? "s" : ""}.`,
    ``,
    resetUrl,
    ``,
    `If you did not request this, please ignore this email.`,
    ``,
    `\u2014 Oakwood Financial Services`
  ].join("\n");
  return { html, text };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  passwordResetTemplate
});
//# sourceMappingURL=password-reset.template.js.map
