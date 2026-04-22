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
var sendgrid_provider_exports = {};
__export(sendgrid_provider_exports, {
  SendGridProvider: () => SendGridProvider
});
module.exports = __toCommonJS(sendgrid_provider_exports);
var import_mail = __toESM(require("@sendgrid/mail"));
var import_env = require("../../../config/env");
class SendGridProvider {
  constructor() {
    import_mail.default.setApiKey(import_env.env.SENDGRID_API_KEY);
  }
  async send(payload) {
    const [response] = await import_mail.default.send({
      from: payload.from ?? `${import_env.env.EMAIL_FROM_NAME} <${import_env.env.EMAIL_FROM}>`,
      to: payload.to,
      subject: payload.subject,
      text: payload.text ?? "",
      html: payload.html
    });
    const messageId = response.headers["x-message-id"] ?? "unknown";
    return { messageId };
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SendGridProvider
});
//# sourceMappingURL=sendgrid.provider.js.map
