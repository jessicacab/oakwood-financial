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
var loan_documents_repository_exports = {};
__export(loan_documents_repository_exports, {
  LoanDocumentsRepository: () => LoanDocumentsRepository
});
module.exports = __toCommonJS(loan_documents_repository_exports);
var import_db = require("../../db");
var import_loan_documents = require("../../db/schema/loan-documents.schema");
class LoanDocumentsRepository {
  async createMany(docs) {
    if (docs.length === 0)
      return [];
    return import_db.db.insert(import_loan_documents.loanDocuments).values(
      docs.map((d) => ({
        applicationId: d.applicationId,
        loanId: d.loanId ?? null,
        type: d.type,
        storageProvider: "S3",
        storageKey: d.storageKey,
        fileName: d.fileName,
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
        checksum: d.checksum,
        status: "UPLOADED",
        metadata: d.metadata ?? null,
        uploadedBy: d.uploadedBy
      }))
    ).returning();
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LoanDocumentsRepository
});
//# sourceMappingURL=loan-documents.repository.js.map
