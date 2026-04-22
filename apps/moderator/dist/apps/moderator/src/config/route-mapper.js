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
var route_mapper_exports = {};
__export(route_mapper_exports, {
  AUTHENTICATED_ROUTES: () => AUTHENTICATED_ROUTES,
  PUBLIC_ROUTES: () => PUBLIC_ROUTES,
  ROUTE_MAPPINGS: () => ROUTE_MAPPINGS,
  isAllowedRoute: () => isAllowedRoute,
  isPublicRoute: () => isPublicRoute,
  mapRouteToBackend: () => mapRouteToBackend
});
module.exports = __toCommonJS(route_mapper_exports);
const ROUTE_MAPPINGS = {
  "/api/auth/*": "/api/auth/*",
  "/api/auth/sign-in": "/api/auth/sign-in",
  "/api/auth/sign-up": "/api/auth/sign-up",
  "/api/auth/sign-out": "/api/auth/sign-out",
  "/api/auth/forgot-password": "/api/auth/forgot-password",
  "/api/auth/reset-password": "/api/auth/reset-password",
  "/api/auth/verify-email": "/api/auth/verify-email",
  "/api/auth/get-session": "/api/auth/get-session",
  "/api/auth/callback/github": "/api/auth/callback/github",
  "/api/auth/callback/google": "/api/auth/callback/google",
  "/products": "/api/client/loan-products",
  "/products/options": "/api/client/loan-products/options",
  "/products/:id": "/api/client/loan-products/:id",
  "/products/:id/terms": "/api/client/loan-products/:id/terms",
  "/applications": "/api/client/loan-applications",
  "/applications/my": "/api/client/loan-applications/my",
  "/applications/:id": "/api/client/loan-applications/:id",
  "/applications/:id/status": "/api/client/loan-applications/:id/status",
  "/applications/:id/notes": "/api/client/loan-applications/:id/notes",
  "/my-loans": "/api/client/loans/my",
  "/my-loans/:id": "/api/client/loans/:id",
  "/schedule/:loanId": "/api/client/installments/my/loan/:loanId",
  "/payments": "/api/client/payments",
  "/payments/history": "/api/client/payments"
};
const PUBLIC_ROUTES = [
  "/api/auth/*",
  "/api/auth/sign-in",
  "/api/auth/sign-up",
  "/api/auth/sign-out",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/verify-email",
  "/api/auth/get-session",
  "/api/auth/callback/github",
  "/api/auth/callback/google",
  "/products",
  "/products/options",
  "/health",
  "/docs"
];
const AUTHENTICATED_ROUTES = [
  "/applications",
  "/applications/my",
  "/applications/:id",
  "/applications/:id/status",
  "/applications/:id/notes",
  "/my-loans",
  "/my-loans/:id",
  "/schedule/:loanId",
  "/payments",
  "/payments/history"
];
function isPublicRoute(path) {
  if (path.startsWith("/docs"))
    return true;
  if (path.startsWith("/products"))
    return true;
  return PUBLIC_ROUTES.some((route) => {
    if (route === path)
      return true;
    if (route.endsWith("/*")) {
      const baseRoute = route.slice(0, -2);
      return path.startsWith(baseRoute);
    }
    return false;
  });
}
function isAllowedRoute(path) {
  return Object.keys(ROUTE_MAPPINGS).some((route) => {
    if (route === path)
      return true;
    if (route.endsWith("/*")) {
      const baseRoute = route.slice(0, -2);
      return path.startsWith(baseRoute);
    }
    if (route.includes(":")) {
      const pattern = route.replace(/:[^/]+/g, "[^/]+");
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(path);
    }
    if (path.startsWith("/docs") || path === "/health")
      return true;
    return false;
  });
}
function mapRouteToBackend(clientPath) {
  for (const [clientRoute, backendRoute] of Object.entries(ROUTE_MAPPINGS)) {
    if (clientRoute === clientPath) {
      return backendRoute;
    }
    if (clientRoute.endsWith("/*")) {
      const baseRoute = clientRoute.slice(0, -2);
      if (clientPath.startsWith(baseRoute)) {
        return clientPath;
      }
    }
    if (clientRoute.includes(":")) {
      const pattern = clientRoute.replace(/:[^/]+/g, "([^/]+)");
      const regex = new RegExp(`^${pattern}$`);
      const match = clientPath.match(regex);
      if (match) {
        let mappedPath = backendRoute;
        const params = clientRoute.match(/:[^/]+/g) || [];
        params.forEach((param, index) => {
          mappedPath = mappedPath.replace(param, match[index + 1]);
        });
        return mappedPath;
      }
    }
  }
  return clientPath;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AUTHENTICATED_ROUTES,
  PUBLIC_ROUTES,
  ROUTE_MAPPINGS,
  isAllowedRoute,
  isPublicRoute,
  mapRouteToBackend
});
//# sourceMappingURL=route-mapper.js.map
