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
var users_routes_exports = {};
__export(users_routes_exports, {
  usersRoutes: () => usersRoutes
});
module.exports = __toCommonJS(users_routes_exports);
var import_users = require("./users.service");
var import_users2 = require("../../types/users.types");
const TAG = ["Users"];
const userResponse = { type: "object", properties: { data: { $ref: "User#" } } };
const userListResponse = { type: "object", properties: { data: { type: "array", items: { $ref: "User#" } } } };
const notFound = { $ref: "ErrorResponse#" };
const service = new import_users.UsersService();
async function usersRoutes(fastify) {
  fastify.get("/", {
    schema: {
      tags: TAG,
      summary: "List all users",
      response: { 200: userListResponse }
    }
  }, async (_req, reply) => {
    const data = await service.getAll();
    return reply.send({ data });
  });
  fastify.get("/:id", {
    schema: {
      tags: TAG,
      summary: "Get user by ID",
      params: { $ref: "IdParam#" },
      response: { 200: userResponse, 404: notFound }
    }
  }, async (req, reply) => {
    const { id } = import_users2.userParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  });
  fastify.get("/:id/applications", {
    schema: {
      tags: TAG,
      summary: "Get all loan applications for a user",
      params: { $ref: "IdParam#" },
      response: {
        200: { type: "object", properties: { data: { type: "array", items: { $ref: "LoanApplication#" } } } },
        404: notFound
      }
    }
  }, async (req, reply) => {
    const { id } = import_users2.userParamsSchema.parse(req.params);
    const data = await service.getApplicationsByUser(id);
    return reply.send({ data });
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  usersRoutes
});
//# sourceMappingURL=users.routes.js.map
