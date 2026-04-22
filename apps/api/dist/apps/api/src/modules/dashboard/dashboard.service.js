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
var dashboard_service_exports = {};
__export(dashboard_service_exports, {
  DashboardService: () => DashboardService
});
module.exports = __toCommonJS(dashboard_service_exports);
var import_dashboard = require("./dashboard.repository");
class DashboardService {
  constructor(repo = new import_dashboard.DashboardRepository()) {
    this.repo = repo;
  }
  async getDashboardData() {
    const [stats, recentApplications, recentUsers] = await Promise.all([
      this.repo.getStats(),
      this.repo.getRecentApplications(),
      (await this.repo.getRecentUsers()).map((user) => ({
        ...user,
        status: user.emailVerified ? "verified" : "not_verified"
      }))
    ]);
    return { stats, recentApplications, recentUsers };
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DashboardService
});
//# sourceMappingURL=dashboard.service.js.map
