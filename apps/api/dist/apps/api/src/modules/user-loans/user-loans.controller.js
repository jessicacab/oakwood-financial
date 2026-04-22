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
var user_loans_controller_exports = {};
__export(user_loans_controller_exports, {
  userLoansController: () => userLoansController
});
module.exports = __toCommonJS(user_loans_controller_exports);
var import_user_loans = require("./user-loans.service");
var import_user_loans2 = require("../../types/user-loans.types");
var import_session = require("../../lib/session");
const service = new import_user_loans.UserLoansService();
const userLoansController = {
  /** GET /api/user-loans – all loans (admin/officer) */
  async getAll(_req, reply) {
    const data = await service.getAll();
    return reply.send({ data });
  },
  /** GET /api/user-loans/my – session user's own loans */
  async getMine(req, reply) {
    const session = await (0, import_session.getSession)(req);
    if (!session)
      return reply.status(401).send({ error: "Unauthorized" });
    const data = await service.getByUser(session.user.id);
    return reply.send({ data });
  },
  /** GET /api/user-loans/:id */
  async getById(req, reply) {
    const { id } = import_user_loans2.userLoanParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  },
  /** POST /api/user-loans – officer creates loan from approved application */
  async create(req, reply) {
    const body = import_user_loans2.createUserLoanSchema.parse(req.body);
    const data = await service.create(body);
    return reply.status(201).send({ data });
  },
  /** PATCH /api/user-loans/:id/status */
  async updateStatus(req, reply) {
    const { id } = import_user_loans2.userLoanParamsSchema.parse(req.params);
    const { status } = import_user_loans2.updateUserLoanStatusSchema.parse(req.body);
    const data = await service.updateStatus(id, status);
    return reply.send({ data });
  },
  /** PATCH /api/user-loans/:id/balances */
  async adjustBalances(req, reply) {
    const { id } = import_user_loans2.userLoanParamsSchema.parse(req.params);
    const body = import_user_loans2.adjustBalancesSchema.parse(req.body);
    const data = await service.adjustBalances(id, body);
    return reply.send({ data });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  userLoansController
});
//# sourceMappingURL=user-loans.controller.js.map
