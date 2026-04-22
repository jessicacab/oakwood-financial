"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var smtp_dev_provider_exports = {};
__export(smtp_dev_provider_exports, {
  SmtpDevProvider: () => SmtpDevProvider
});
module.exports = __toCommonJS(smtp_dev_provider_exports);
var import_nodemailer = __toESM(require("nodemailer"));
var import_env = require("../../../config/env");
class SmtpDevProvider {
  transporter;
  constructor() {
    this.transporter = import_nodemailer.default.createTransport({
      host: import_env.env.SMTPDEV_HOST,
      port: import_env.env.SMTPDEV_PORT,
      secure: import_env.env.SMTPDEV_SECURE ?? false,
      auth: {
        user: import_env.env.SMTPDEV_USER,
        pass: import_env.env.SMTPDEV_PASS
      }
    });
  }
  async send(payload) {
    console.log("Sending email via smtp.dev with payload:", payload);
    const info = await this.transporter.sendMail({
      from: payload.from ?? `"${import_env.env.EMAIL_FROM_NAME}" <${import_env.env.EMAIL_FROM}>`,
      to: Array.isArray(payload.to) ? payload.to.join(", ") : payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html
    });
    return { messageId: info.messageId };
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SmtpDevProvider
});
//# sourceMappingURL=smtp-dev.provider.js.map
