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
var loan_applications_controller_exports = {};
__export(loan_applications_controller_exports, {
  loanApplicationsController: () => loanApplicationsController
});
module.exports = __toCommonJS(loan_applications_controller_exports);
var import_loan_applications = require("./loan-applications.service");
var import_loan_applications2 = require("../../types/loan-applications.types");
var import_loan_documents = require("../../types/loan-documents.types");
var import_session = require("../../lib/session");
const service = new import_loan_applications.LoanApplicationsService();
const loanApplicationsController = {
  async getAll(_req, reply) {
    const data = await service.getAll();
    return reply.send({ data });
  },
  async getMine(req, reply) {
    const session = await (0, import_session.getSession)(req);
    if (!session)
      return reply.status(401).send({ error: "Unauthorized" });
    const data = await service.getByUser(session.user.id);
    return reply.send({ data });
  },
  async getById(req, reply) {
    const { id } = import_loan_applications2.loanApplicationParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  },
  /** POST /api/loan-applications
   *
   * Accepts multipart/form-data:
   *   - Form fields: productId, requestedAmount, requestedTermMonths,
   *                  declaredIncome, declaredExpenses, purpose
   *   - File fields:  `documents` (multiple) – each file should have an
   *                  accompanying `documentType_N` field (N = 0,1,2...)
   *                  Defaults to `OTHER` if not provided.
   */
  async create(req, reply) {
    const session = await (0, import_session.getSession)(req);
    if (!session)
      return reply.status(401).send({ error: "Unauthorized" });
    const fields = {};
    const files = [];
    let fileIndex = 0;
    for await (const part of req.parts()) {
      if (part.type === "file") {
        const buffer = await part.toBuffer();
        const rawType = fields[`documentType_${fileIndex}`] ?? "OTHER";
        const documentType = import_loan_documents.documentTypeSchema.catch("OTHER").parse(rawType);
        files.push({
          buffer,
          originalName: part.filename,
          mimeType: part.mimetype,
          documentType
        });
        fileIndex++;
      } else {
        fields[part.fieldname] = part.value;
      }
    }
    const body = import_loan_applications2.createLoanApplicationSchema.parse({
      productId: fields.productId,
      termId: fields.termId,
      requestedAmount: fields.requestedAmount ? Number(fields.requestedAmount) : void 0,
      requestedTermMonths: fields.requestedTermMonths ? Number(fields.requestedTermMonths) : void 0,
      declaredIncome: fields.declaredIncome ? Number(fields.declaredIncome) : void 0,
      declaredExpenses: fields.declaredExpenses ? Number(fields.declaredExpenses) : void 0,
      purpose: fields.purpose
    });
    const data = await service.create(session.user.id, body, files);
    return reply.status(201).send({ data });
  },
  /** PATCH /api/loan-applications/:id */
  async update(req, reply) {
    const { id } = import_loan_applications2.loanApplicationParamsSchema.parse(req.params);
    const body = import_loan_applications2.updateLoanApplicationSchema.parse(req.body);
    const data = await service.update(id, body);
    return reply.send({ data });
  },
  /** PATCH /api/loan-applications/:id/status */
  async updateStatus(req, reply) {
    const { id } = import_loan_applications2.loanApplicationParamsSchema.parse(req.params);
    const { status } = import_loan_applications2.updateLoanApplicationStatusSchema.parse(req.body);
    const data = await service.updateStatus(id, status);
    return reply.send({ data });
  },
  /** DELETE /api/loan-applications/:id */
  async remove(req, reply) {
    const { id } = import_loan_applications2.loanApplicationParamsSchema.parse(req.params);
    await service.remove(id);
    return reply.status(204).send();
  },
  /** GET /api/loan-applications/:id/notes */
  async getNotes(req, reply) {
    const { id } = import_loan_applications2.loanApplicationParamsSchema.parse(req.params);
    const data = await service.getNotes(id);
    return reply.send({ data });
  },
  /** POST /api/loan-applications/:id/notes */
  async addNote(req, reply) {
    const session = await (0, import_session.getSession)(req);
    if (!session)
      return reply.status(401).send({ error: "Unauthorized" });
    const { id } = import_loan_applications2.loanApplicationParamsSchema.parse(req.params);
    const body = import_loan_applications2.createNoteSchema.parse(req.body);
    const data = await service.addNote(id, session.user.id, body);
    return reply.status(201).send({ data });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loanApplicationsController
});
//# sourceMappingURL=loan-applications.controller.js.map
