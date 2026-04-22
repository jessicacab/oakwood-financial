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
var session_exports = {};
__export(session_exports, {
  getSession: () => getSession,
  requireAdminAuth: () => requireAdminAuth,
  requireAuth: () => requireAuth
});
module.exports = __toCommonJS(session_exports);
var import_node = require("better-auth/node");
var import_auth = require("../lib/auth");
async function getSession(request) {
  console.log("Getting session for request with headers:", request.headers);
  const session = await import_auth.auth.api.getSession({
    headers: (0, import_node.fromNodeHeaders)(request.headers)
  });
  console.log("Retrieved session:", session);
  return session;
}
async function requireAuth(request, reply) {
  const session = await getSession(request);
  if (!session) {
    return reply.status(401).send({ error: "Unauthorized" });
  }
  request.session = session;
}
async function requireAdminAuth(request, reply) {
  const session = await getSession(request);
  if (!session || session.user.role !== "admin") {
    return reply.status(401).send({ error: "Unauthorized" });
  }
  request.session = session;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getSession,
  requireAdminAuth,
  requireAuth
});
//# sourceMappingURL=session.js.map
