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
var welcome_template_exports = {};
__export(welcome_template_exports, {
  welcomeTemplate: () => welcomeTemplate
});
module.exports = __toCommonJS(welcome_template_exports);
var import_base = require("./base.template");
function welcomeTemplate(name) {
  const html = (0, import_base.baseTemplate)(`
    <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1a1a1a;">
      Welcome to Oakwood, ${name}!
    </h2>
    <p style="margin:0 0 24px;font-size:15px;color:#666666;line-height:1.6;">
      We're glad to have you on board. Your account is ready \u2014 you can now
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
    `\u2014 Oakwood Financial Services`
  ].join("\n");
  return { html, text };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  welcomeTemplate
});
//# sourceMappingURL=welcome.template.js.map
