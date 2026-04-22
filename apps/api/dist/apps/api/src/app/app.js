"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var app_exports = {};
__export(app_exports, {
  app: () => app
});
module.exports = __toCommonJS(app_exports);
var import_zod = require("zod");
var import_swagger = __toESM(require("../plugins/swagger.plugin"));
var import_db = __toESM(require("../plugins/db.plugin"));
var import_cors = __toESM(require("../plugins/cors.plugin"));
var import_multipart = __toESM(require("../plugins/multipart.plugin"));
var import_auth = require("../lib/auth");
var import_client = require("./client");
var import_private = require("./private");
async function app(fastify, _opts) {
  await fastify.register(import_swagger.default);
  await fastify.register(import_cors.default);
  await fastify.register(import_db.default);
  await fastify.register(import_multipart.default);
  fastify.setErrorHandler((error, _req, reply) => {
    if (error instanceof import_zod.ZodError) {
      return reply.status(422).send({
        error: "Validation failed",
        issues: error.flatten().fieldErrors
      });
    }
    const code = error.code;
    const STATUS_MAP = {
      NOT_FOUND: 404,
      BAD_REQUEST: 400,
      UNAUTHORIZED: 401,
      FORBIDDEN: 403,
      CONFLICT: 409
    };
    if (code && code in STATUS_MAP) {
      return reply.status(STATUS_MAP[code]).send({ error: error.message });
    }
    fastify.log.error(error);
    return reply.status(500).send({ error: "Internal server error" });
  });
  fastify.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    async handler(request, reply) {
      const url = new URL(request.url, `http://${request.headers.host}`);
      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value)
          headers.append(key, value.toString());
      });
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...request.body ? { body: JSON.stringify(request.body) } : {}
      });
      const response = await import_auth.auth.handler(req);
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      reply.send(response.body ? await response.text() : null);
    }
  });
  fastify.register(import_client.clientRoutes, { prefix: "/api/client" });
  fastify.register(import_private.privateRoutes, { prefix: "/api/private" });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  app
});
//# sourceMappingURL=app.js.map
