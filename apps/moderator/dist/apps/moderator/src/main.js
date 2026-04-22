"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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
var import_express = __toESM(require("express"));
var import_cors = __toESM(require("cors"));
var import_http_proxy_middleware = require("http-proxy-middleware");
var import_swagger_ui_express = __toESM(require("swagger-ui-express"));
var import_env = require("./config/env");
var import_route_mapper = require("./config/route-mapper");
var import_swagger = require("./config/swagger");
const app = (0, import_express.default)();
app.use((0, import_cors.default)({
  origin: import_env.env.CLIENT_ORIGIN,
  credentials: true
}));
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "moderator-gateway",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.use("/docs", import_swagger_ui_express.default.serve, import_swagger_ui_express.default.setup(import_swagger.swaggerSpec, {
  customSiteTitle: "Loan Client API Docs",
  customCss: ".swagger-ui .topbar { display: none }"
}));
app.use((req, res, next) => {
  const path = req.path;
  console.log(path);
  if (!(0, import_route_mapper.isAllowedRoute)(path)) {
    return res.status(404).json({
      error: "Not Found",
      message: "Route not available on client gateway"
    });
  }
  if ((0, import_route_mapper.isPublicRoute)(path)) {
    return next();
  }
  const sessionCookie = req.headers.cookie?.includes("better-auth.session_token");
  if (!sessionCookie) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Authentication required for this route"
    });
  }
  next();
});
app.use("/", (0, import_http_proxy_middleware.createProxyMiddleware)({
  target: import_env.env.API_URL,
  changeOrigin: true,
  router: (req) => import_env.env.API_URL,
  pathRewrite: (path, req) => {
    const mappedPath = (0, import_route_mapper.mapRouteToBackend)(path);
    console.log(`[proxy] ${path} \u2192 ${mappedPath}`);
    return mappedPath;
  },
  on: {
    proxyReq: (proxyReq, req) => {
      if (req.headers.cookie) {
        proxyReq.setHeader("cookie", req.headers.cookie);
      }
      if (req.headers.authorization) {
        proxyReq.setHeader("authorization", req.headers.authorization);
      }
    },
    proxyRes: (proxyRes, req, res) => {
      const setCookie = proxyRes.headers["set-cookie"];
      if (setCookie) {
        res.setHeader("set-cookie", setCookie);
      }
      delete proxyRes.headers["access-control-allow-origin"];
      delete proxyRes.headers["access-control-allow-credentials"];
      delete proxyRes.headers["access-control-allow-methods"];
      delete proxyRes.headers["access-control-allow-headers"];
      const requestOrigin = req.headers.origin;
      if (requestOrigin) {
        res.setHeader("Access-Control-Allow-Origin", requestOrigin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
      }
    }
  }
}));
app.listen(import_env.env.PORT, import_env.env.HOST, () => {
  console.log(`[ moderator ] Gateway running on http://${import_env.env.HOST}:${import_env.env.PORT}`);
  console.log(`[ moderator ] Swagger docs at http://${import_env.env.HOST}:${import_env.env.PORT}/docs`);
  console.log(`[ moderator ] Proxying to ${import_env.env.API_URL}`);
});
//# sourceMappingURL=main.js.map
