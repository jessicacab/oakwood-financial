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
var users_service_exports = {};
__export(users_service_exports, {
  UsersService: () => UsersService
});
module.exports = __toCommonJS(users_service_exports);
var import_users = require("./users.repository");
var import_loan_applications = require("../loan-applications/loan-applications.repository");
var import_errors = require("../../lib/errors");
class UsersService {
  constructor(repo = new import_users.UsersRepository(), appsRepo = new import_loan_applications.LoanApplicationsRepository()) {
    this.repo = repo;
    this.appsRepo = appsRepo;
  }
  async getAll() {
    return this.repo.findAll();
  }
  async getById(id) {
    const found = await this.repo.findById(id);
    if (!found)
      throw (0, import_errors.notFound)("User not found");
    const comments = await this.repo.findNotesByUser(id);
    return { ...found, comments };
  }
  async getApplicationsByUser(userId) {
    await this.getById(userId);
    return this.appsRepo.findByUser(userId);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  UsersService
});
//# sourceMappingURL=users.service.js.map
