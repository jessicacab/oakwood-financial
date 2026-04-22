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
var installments_controller_exports = {};
__export(installments_controller_exports, {
  installmentsController: () => installmentsController
});
module.exports = __toCommonJS(installments_controller_exports);
var import_zod = require("zod");
var import_installments = require("./installments.service");
var import_session = require("../../lib/session");
const service = new import_installments.InstallmentsService();
const loanParamsSchema = import_zod.z.object({
  loanId: import_zod.z.string().min(1, "Invalid loan id")
});
const installmentsController = {
  /** GET /api/private/installments/loan/:loanId — officer view, no ownership check */
  async getByLoan(req, reply) {
    const { loanId } = loanParamsSchema.parse(req.params);
    const data = await service.getByLoan(loanId);
    return reply.send({ data });
  },
  /** GET /api/client/installments/my/loan/:loanId — borrower view, ownership enforced */
  async getByLoanForUser(req, reply) {
    const session = await (0, import_session.getSession)(req);
    if (!session)
      return reply.status(401).send({ error: "Unauthorized" });
    const { loanId } = loanParamsSchema.parse(req.params);
    const data = await service.getByLoanForUser(loanId, session.user.id);
    return reply.send({ data });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  installmentsController
});
//# sourceMappingURL=installments.controller.js.map
