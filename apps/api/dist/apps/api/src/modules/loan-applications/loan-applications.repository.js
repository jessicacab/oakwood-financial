"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var loan_applications_repository_exports = {};
__export(loan_applications_repository_exports, {
  LoanApplicationsRepository: () => LoanApplicationsRepository
});
module.exports = __toCommonJS(loan_applications_repository_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../../db");
var import_generate_number = require("../../lib/generate-number");
var import_loan_applications = require("../../db/schema/loan-applications.schema");
var import_auth = require("../../db/schema/auth.schema");
var import_schema = require("../../db/schema");
class LoanApplicationsRepository {
  async findAll() {
    return import_db.db.select({
      id: import_loan_applications.loanApplications.id,
      applicationNumber: import_loan_applications.loanApplications.applicationNumber,
      userId: import_loan_applications.loanApplications.userId,
      productId: import_loan_applications.loanApplications.productId,
      termId: import_loan_applications.loanApplications.termId,
      requestedAmount: import_loan_applications.loanApplications.requestedAmount,
      declaredIncome: import_loan_applications.loanApplications.declaredIncome,
      declaredExpenses: import_loan_applications.loanApplications.declaredExpenses,
      purpose: import_loan_applications.loanApplications.purpose,
      status: import_loan_applications.loanApplications.status,
      submittedAt: import_loan_applications.loanApplications.submittedAt,
      decidedAt: import_loan_applications.loanApplications.decidedAt,
      createdAt: import_loan_applications.loanApplications.createdAt,
      userName: import_auth.user.name,
      userEmail: import_auth.user.email
    }).from(import_loan_applications.loanApplications).innerJoin(import_auth.user, (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.userId, import_auth.user.id)).orderBy((0, import_drizzle_orm.desc)(import_loan_applications.loanApplications.createdAt));
  }
  async findByUser(userId) {
    return import_db.db.select().from(import_loan_applications.loanApplications).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.userId, userId)).orderBy((0, import_drizzle_orm.desc)(import_loan_applications.loanApplications.createdAt));
  }
  async findById(id) {
    const [row] = await import_db.db.select({
      id: import_loan_applications.loanApplications.id,
      userId: import_auth.user.idNumber,
      applicationNumber: import_loan_applications.loanApplications.applicationNumber,
      productId: import_loan_applications.loanApplications.productId,
      termId: import_loan_applications.loanApplications.termId,
      term: import_schema.loanProductTerms.termMonths,
      product: import_schema.loanProducts.name,
      requestedAmount: import_loan_applications.loanApplications.requestedAmount,
      declaredIncome: import_loan_applications.loanApplications.declaredIncome,
      declaredExpenses: import_loan_applications.loanApplications.declaredExpenses,
      purpose: import_loan_applications.loanApplications.purpose,
      status: import_loan_applications.loanApplications.status,
      submittedAt: import_loan_applications.loanApplications.submittedAt,
      decidedAt: import_loan_applications.loanApplications.decidedAt,
      createdAt: import_loan_applications.loanApplications.createdAt,
      userName: import_auth.user.name,
      userEmail: import_auth.user.email
    }).from(import_loan_applications.loanApplications).innerJoin(import_auth.user, (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.userId, import_auth.user.id)).innerJoin(import_schema.loanProducts, (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.productId, import_schema.loanProducts.id)).innerJoin(import_schema.loanProductTerms, (0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.termId, import_schema.loanProductTerms.id)).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, id));
    return row ?? null;
  }
  async create(userId, data) {
    const applicationNumber = await (0, import_generate_number.generateApplicationNumber)();
    const [row] = await import_db.db.insert(import_loan_applications.loanApplications).values({
      userId,
      applicationNumber,
      productId: data.productId,
      termId: data.termId,
      requestedAmount: String(data.requestedAmount),
      declaredIncome: data.declaredIncome !== void 0 ? String(data.declaredIncome) : null,
      declaredExpenses: data.declaredExpenses !== void 0 ? String(data.declaredExpenses) : null,
      purpose: data.purpose ?? null,
      status: "SUBMITTED"
    }).returning();
    return row;
  }
  async update(id, data) {
    const patch = {};
    if (data.productId !== void 0)
      patch.productId = data.productId;
    if (data.termId !== void 0)
      patch.termId = data.termId;
    if (data.requestedAmount !== void 0)
      patch.requestedAmount = String(data.requestedAmount);
    if (data.declaredIncome !== void 0)
      patch.declaredIncome = String(data.declaredIncome);
    if (data.declaredExpenses !== void 0)
      patch.declaredExpenses = String(data.declaredExpenses);
    if (data.purpose !== void 0)
      patch.purpose = data.purpose;
    const [row] = await import_db.db.update(import_loan_applications.loanApplications).set(patch).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, id)).returning();
    return row ?? null;
  }
  async updateStatus(id, status) {
    const patch = { status };
    if (status === "SUBMITTED")
      patch.submittedAt = /* @__PURE__ */ new Date();
    if (["APPROVED", "REJECTED", "CANCELLED"].includes(status))
      patch.decidedAt = /* @__PURE__ */ new Date();
    const [row] = await import_db.db.update(import_loan_applications.loanApplications).set(patch).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, id)).returning();
    return row ?? null;
  }
  async remove(id) {
    const [row] = await import_db.db.delete(import_loan_applications.loanApplications).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.id, id)).returning();
    return row ?? null;
  }
  async findNotes(applicationId) {
    return import_db.db.select({
      id: import_loan_applications.applicationNotes.id,
      applicationId: import_loan_applications.applicationNotes.applicationId,
      authorId: import_loan_applications.applicationNotes.authorId,
      content: import_loan_applications.applicationNotes.content,
      createdAt: import_loan_applications.applicationNotes.createdAt,
      author: { name: import_auth.user.name, email: import_auth.user.email }
    }).from(import_loan_applications.applicationNotes).innerJoin(import_auth.user, (0, import_drizzle_orm.eq)(import_loan_applications.applicationNotes.authorId, import_auth.user.id)).where((0, import_drizzle_orm.eq)(import_loan_applications.applicationNotes.applicationId, applicationId)).orderBy((0, import_drizzle_orm.desc)(import_loan_applications.applicationNotes.createdAt));
  }
  async addNote(applicationId, authorId, content) {
    const [row] = await import_db.db.insert(import_loan_applications.applicationNotes).values({ applicationId, authorId, content }).returning();
    return row;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LoanApplicationsRepository
});
//# sourceMappingURL=loan-applications.repository.js.map
