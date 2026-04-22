"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var schema_exports = {};
module.exports = __toCommonJS(schema_exports);
__reExport(schema_exports, require("./auth.schema"), module.exports);
__reExport(schema_exports, require("./loan-products.schema"), module.exports);
__reExport(schema_exports, require("./loan-applications.schema"), module.exports);
__reExport(schema_exports, require("./user-loans.schema"), module.exports);
__reExport(schema_exports, require("./loan-installments.schema"), module.exports);
__reExport(schema_exports, require("./loan-documents.schema"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./auth.schema"),
  ...require("./loan-products.schema"),
  ...require("./loan-applications.schema"),
  ...require("./user-loans.schema"),
  ...require("./loan-installments.schema"),
  ...require("./loan-documents.schema")
});
//# sourceMappingURL=index.js.map
