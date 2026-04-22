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
var users_repository_exports = {};
__export(users_repository_exports, {
  UsersRepository: () => UsersRepository
});
module.exports = __toCommonJS(users_repository_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_db = require("../../db");
var import_auth = require("../../db/schema/auth.schema");
var import_loan_applications = require("../../db/schema/loan-applications.schema");
class UsersRepository {
  async findAll() {
    const rows = await import_db.db.select({
      id: import_auth.user.id,
      name: import_auth.user.name,
      email: import_auth.user.email,
      emailVerified: import_auth.user.emailVerified,
      image: import_auth.user.image,
      firstName: import_auth.user.firstName,
      lastName: import_auth.user.lastName,
      idNumber: import_auth.user.idNumber,
      phoneNumber: import_auth.user.phoneNumber,
      createdAt: import_auth.user.createdAt,
      updatedAt: import_auth.user.updatedAt
    }).from(import_auth.user).orderBy((0, import_drizzle_orm.desc)(import_auth.user.createdAt));
    return rows;
  }
  async findById(id) {
    const rows = await import_db.db.select({
      id: import_auth.user.id,
      name: import_auth.user.name,
      email: import_auth.user.email,
      emailVerified: import_auth.user.emailVerified,
      image: import_auth.user.image,
      firstName: import_auth.user.firstName,
      lastName: import_auth.user.lastName,
      idNumber: import_auth.user.idNumber,
      phoneNumber: import_auth.user.phoneNumber,
      createdAt: import_auth.user.createdAt,
      updatedAt: import_auth.user.updatedAt,
      banned: import_auth.user.banned,
      banReason: import_auth.user.banReason,
      banExpires: import_auth.user.banExpires
    }).from(import_auth.user).where((0, import_drizzle_orm.eq)(import_auth.user.id, id)).limit(1);
    return rows[0] ?? null;
  }
  async findNotesByUser(userId) {
    return import_db.db.select({
      id: import_loan_applications.applicationNotes.id,
      applicationId: import_loan_applications.applicationNotes.applicationId,
      authorId: import_loan_applications.applicationNotes.authorId,
      content: import_loan_applications.applicationNotes.content,
      createdAt: import_loan_applications.applicationNotes.createdAt,
      author: { name: import_auth.user.name, email: import_auth.user.email }
    }).from(import_loan_applications.applicationNotes).innerJoin(import_loan_applications.loanApplications, (0, import_drizzle_orm.eq)(import_loan_applications.applicationNotes.applicationId, import_loan_applications.loanApplications.id)).innerJoin(import_auth.user, (0, import_drizzle_orm.eq)(import_loan_applications.applicationNotes.authorId, import_auth.user.id)).where((0, import_drizzle_orm.eq)(import_loan_applications.loanApplications.userId, userId)).orderBy((0, import_drizzle_orm.desc)(import_loan_applications.applicationNotes.createdAt));
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  UsersRepository
});
//# sourceMappingURL=users.repository.js.map
