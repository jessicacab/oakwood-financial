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
var loan_documents_types_exports = {};
__export(loan_documents_types_exports, {
  documentStatusSchema: () => documentStatusSchema,
  documentTypeSchema: () => documentTypeSchema,
  documentUploadMetaSchema: () => documentUploadMetaSchema,
  loanDocumentSchema: () => loanDocumentSchema
});
module.exports = __toCommonJS(loan_documents_types_exports);
var import_zod = require("zod");
const documentTypeSchema = import_zod.z.enum([
  "ID",
  "PROOF_OF_ADDRESS",
  "BANK_STATEMENT",
  "CONTRACT",
  "OTHER"
]);
const documentStatusSchema = import_zod.z.enum(["UPLOADED", "VERIFIED", "REJECTED"]);
const loanDocumentSchema = import_zod.z.object({
  id: import_zod.z.string(),
  loanId: import_zod.z.string().nullable(),
  applicationId: import_zod.z.string().nullable(),
  type: documentTypeSchema,
  storageProvider: import_zod.z.string(),
  storageKey: import_zod.z.string(),
  fileName: import_zod.z.string(),
  mimeType: import_zod.z.string(),
  sizeBytes: import_zod.z.number().int(),
  checksum: import_zod.z.string().nullable(),
  status: documentStatusSchema,
  metadata: import_zod.z.unknown().nullable(),
  uploadedBy: import_zod.z.string(),
  uploadedAt: import_zod.z.date()
});
const documentUploadMetaSchema = import_zod.z.object({
  type: documentTypeSchema.default("OTHER")
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  documentStatusSchema,
  documentTypeSchema,
  documentUploadMetaSchema,
  loanDocumentSchema
});
//# sourceMappingURL=loan-documents.types.js.map
