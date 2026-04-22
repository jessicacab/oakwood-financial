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
var email_service_exports = {};
__export(email_service_exports, {
  EmailService: () => EmailService,
  emailService: () => emailService
});
module.exports = __toCommonJS(email_service_exports);
var import_env = require("../../config/env");
var import_otp = require("./templates/otp.template");
var import_welcome = require("./templates/welcome.template");
var import_loan_status = require("./templates/loan-status.template");
var import_password_reset = require("./templates/password-reset.template");
class EmailService {
  provider;
  constructor(provider) {
    if (provider) {
      this.provider = provider;
      return;
    }
    this.provider = EmailService.resolveProvider();
  }
  send(payload) {
    return this.provider.send(payload);
  }
  // ─── Emails ───────────────────────────────────────────────────────────────
  sendOtp(to, name, otp, options) {
    const { html, text } = (0, import_otp.otpTemplate)({ name, otp, ...options });
    return this.send({ to, subject: "Your Oakwood verification code", html, text });
  }
  sendWelcome(to, name) {
    const { html, text } = (0, import_welcome.welcomeTemplate)(name);
    return this.send({ to, subject: `Welcome to Oakwood, ${name}!`, html, text });
  }
  sendLoanApplicationReceived(to, name, applicationId) {
    const { html, text } = (0, import_loan_status.loanApplicationReceivedTemplate)(name, applicationId);
    return this.send({ to, subject: "Your loan application was received", html, text });
  }
  sendLoanStatusUpdate(to, name, applicationId, status) {
    const { html, text } = (0, import_loan_status.loanStatusTemplate)(name, applicationId, status);
    return this.send({ to, subject: `Loan application ${status.toLowerCase()}`, html, text });
  }
  sendPasswordReset(to, name, resetUrl, expiresInHours) {
    const { html, text } = (0, import_password_reset.passwordResetTemplate)(name, resetUrl, expiresInHours);
    return this.send({ to, subject: "Reset your Oakwood password", html, text });
  }
  // ─── Private ──────────────────────────────────────────────────────────────
  static resolveProvider() {
    const selected = import_env.env.EMAIL_PROVIDER ?? "smtp-dev";
    switch (selected) {
      case "sendgrid": {
        const { SendGridProvider } = require("./providers/sendgrid.provider");
        return new SendGridProvider();
      }
      case "resend": {
        const { ResendProvider } = require("./providers/resend.provider");
        return new ResendProvider();
      }
      case "smtp-dev": {
        console.log("Using smtp.dev email provider");
        const { SmtpDevProvider } = require("./providers/smtp-dev.provider");
        return new SmtpDevProvider();
      }
      case "nodemailer":
      default: {
        const { NodemailerProvider } = require("./providers/nodemailer.provider");
        return new NodemailerProvider();
      }
    }
  }
}
const emailService = new EmailService();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EmailService,
  emailService
});
//# sourceMappingURL=email.service.js.map
