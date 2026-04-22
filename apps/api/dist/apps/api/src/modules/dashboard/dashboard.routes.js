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
var dashboard_routes_exports = {};
__export(dashboard_routes_exports, {
  dashboardRoutes: () => dashboardRoutes
});
module.exports = __toCommonJS(dashboard_routes_exports);
var import_dashboard = require("./dashboard.controller");
const TAG = ["Dashboard"];
async function dashboardRoutes(fastify) {
  fastify.get("/", {
    schema: {
      tags: TAG,
      summary: "Get dashboard stats and recent data",
      security: [{ cookieAuth: [] }],
      response: {
        200: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                stats: { $ref: "DashboardStats#" },
                recentApplications: { type: "array", items: { $ref: "DashboardRecentApplication#" } },
                recentUsers: { type: "array", items: { $ref: "DashboardRecentUser#" } }
              }
            }
          }
        }
      }
    }
  }, import_dashboard.dashboardController.getDashboard);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dashboardRoutes
});
//# sourceMappingURL=dashboard.routes.js.map
