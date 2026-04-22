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
var loan_status_template_exports = {};
__export(loan_status_template_exports, {
  loanApplicationReceivedTemplate: () => loanApplicationReceivedTemplate,
  loanStatusTemplate: () => loanStatusTemplate
});
module.exports = __toCommonJS(loan_status_template_exports);
var import_base = require("./base.template");
const STATUS_CONFIG = {
  SUBMITTED: {
    label: "Submitted",
    color: "#1a6ab1",
    bg: "#e8f1fb",
    icon: "\u{1F4CB}",
    message: "Your application has been submitted and is awaiting review by our team."
  },
  IN_REVIEW: {
    label: "In Review",
    color: "#a16b00",
    bg: "#fdf3dc",
    icon: "\u{1F50D}",
    message: "Our team is currently reviewing your application. We will be in touch soon."
  },
  APPROVED: {
    label: "Approved",
    color: "#1a7a4a",
    bg: "#e6f7ee",
    icon: "\u2705",
    message: "Congratulations! Your loan application has been approved."
  },
  REJECTED: {
    label: "Rejected",
    color: "#b91c1c",
    bg: "#fde8e8",
    icon: "\u274C",
    message: "Unfortunately, your application was not approved at this time. Please contact us if you have questions."
  }
};
const DEFAULT_STATUS = {
  label: "Updated",
  color: "#555555",
  bg: "#f0f0f0",
  icon: "\u{1F4EC}",
  message: "Your loan application status has been updated."
};
function loanStatusTemplate(name, applicationId, status) {
  const cfg = STATUS_CONFIG[status] ?? DEFAULT_STATUS;
  const html = (0, import_base.baseTemplate)(`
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
    `\u2014 Oakwood Financial Services`
  ].join("\n");
  return { html, text };
}
function loanApplicationReceivedTemplate(name, applicationId) {
  return loanStatusTemplate(name, applicationId, "SUBMITTED");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanApplicationReceivedTemplate,
  loanStatusTemplate
});
//# sourceMappingURL=loan-status.template.js.map
