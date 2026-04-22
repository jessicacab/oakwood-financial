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
var errors_exports = {};
__export(errors_exports, {
  badRequest: () => badRequest,
  conflict: () => conflict,
  forbidden: () => forbidden,
  notFound: () => notFound,
  unauthorized: () => unauthorized
});
module.exports = __toCommonJS(errors_exports);
function notFound(msg = "Not found") {
  const err = new Error(msg);
  err.code = "NOT_FOUND";
  return err;
}
function badRequest(msg) {
  const err = new Error(msg);
  err.code = "BAD_REQUEST";
  return err;
}
function unauthorized(msg = "Unauthorized") {
  const err = new Error(msg);
  err.code = "UNAUTHORIZED";
  return err;
}
function forbidden(msg = "Forbidden") {
  const err = new Error(msg);
  err.code = "FORBIDDEN";
  return err;
}
function conflict(msg) {
  const err = new Error(msg);
  err.code = "CONFLICT";
  return err;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  badRequest,
  conflict,
  forbidden,
  notFound,
  unauthorized
});
//# sourceMappingURL=errors.js.map
