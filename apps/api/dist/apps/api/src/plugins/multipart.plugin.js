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
var multipart_plugin_exports = {};
__export(multipart_plugin_exports, {
  default: () => multipart_plugin_default
});
module.exports = __toCommonJS(multipart_plugin_exports);
var import_fastify_plugin = __toESM(require("fastify-plugin"));
var import_multipart = __toESM(require("@fastify/multipart"));
const multipartPlugin = async (fastify) => {
  fastify.register(import_multipart.default, {
    limits: {
      fileSize: 10 * 1024 * 1024,
      // 10 MB per file
      files: 10,
      // max 10 files per request
      fields: 20
      // max non-file fields
    }
  });
};
var multipart_plugin_default = (0, import_fastify_plugin.default)(multipartPlugin, { name: "multipart" });
//# sourceMappingURL=multipart.plugin.js.map
