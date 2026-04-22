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
var loan_documents_schema_exports = {};
__export(loan_documents_schema_exports, {
  documentStatusEnum: () => documentStatusEnum,
  documentTypeEnum: () => documentTypeEnum,
  loanDocuments: () => loanDocuments
});
module.exports = __toCommonJS(loan_documents_schema_exports);
var import_pg_core = require("drizzle-orm/pg-core");
var import_auth = require("./auth.schema");
var import_loan_applications = require("./loan-applications.schema");
var import_user_loans = require("./user-loans.schema");
const documentTypeEnum = (0, import_pg_core.pgEnum)("document_type", [
  "ID",
  "PROOF_OF_ADDRESS",
  "BANK_STATEMENT",
  "CONTRACT",
  "OTHER"
]);
const documentStatusEnum = (0, import_pg_core.pgEnum)("document_status", [
  "UPLOADED",
  "VERIFIED",
  "REJECTED"
]);
const loanDocuments = (0, import_pg_core.pgTable)("loan_documents", {
  id: (0, import_pg_core.text)("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  loanId: (0, import_pg_core.text)("loan_id").references(() => import_user_loans.userLoans.id, { onDelete: "set null" }),
  applicationId: (0, import_pg_core.text)("application_id").references(() => import_loan_applications.loanApplications.id, { onDelete: "set null" }),
  type: documentTypeEnum("type").notNull(),
  storageProvider: (0, import_pg_core.text)("storage_provider").notNull(),
  // e.g. S3, GCS, local
  storageKey: (0, import_pg_core.text)("storage_key").notNull(),
  fileName: (0, import_pg_core.text)("file_name").notNull(),
  mimeType: (0, import_pg_core.text)("mime_type").notNull(),
  sizeBytes: (0, import_pg_core.integer)("size_bytes").notNull(),
  checksum: (0, import_pg_core.text)("checksum"),
  status: documentStatusEnum("status").notNull().default("UPLOADED"),
  metadata: (0, import_pg_core.jsonb)("metadata"),
  uploadedBy: (0, import_pg_core.text)("uploaded_by").notNull().references(() => import_auth.user.id),
  uploadedAt: (0, import_pg_core.timestamp)("uploaded_at").defaultNow().notNull()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  documentStatusEnum,
  documentTypeEnum,
  loanDocuments
});
//# sourceMappingURL=loan-documents.schema.js.map
