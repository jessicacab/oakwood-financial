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
var dashboard_controller_exports = {};
__export(dashboard_controller_exports, {
  dashboardController: () => dashboardController
});
module.exports = __toCommonJS(dashboard_controller_exports);
var import_dashboard = require("./dashboard.service");
const service = new import_dashboard.DashboardService();
const dashboardController = {
  /** GET /api/dashboard */
  async getDashboard(_req, reply) {
    const data = await service.getDashboardData();
    return reply.send({ data });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dashboardController
});
//# sourceMappingURL=dashboard.controller.js.map
