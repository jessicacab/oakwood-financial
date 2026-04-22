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
var resend_provider_exports = {};
__export(resend_provider_exports, {
  ResendProvider: () => ResendProvider
});
module.exports = __toCommonJS(resend_provider_exports);
var import_resend = require("resend");
var import_env = require("../../../config/env");
class ResendProvider {
  client;
  constructor() {
    this.client = new import_resend.Resend(import_env.env.RESEND_API_KEY);
  }
  async send(payload) {
    const options = {
      from: payload.from ?? import_env.env.EMAIL_FROM ?? `${import_env.env.EMAIL_FROM_NAME} <onboarding@resend.dev>`,
      to: Array.isArray(payload.to) ? payload.to : [payload.to],
      subject: payload.subject,
      html: payload.html ?? payload.text ?? "",
      ...payload.text ? { text: payload.text } : {}
    };
    const { data, error } = await this.client.emails.send(options);
    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }
    return { messageId: data.id };
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ResendProvider
});
//# sourceMappingURL=resend.provider.js.map
