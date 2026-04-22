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
var routes_exports = {};
__export(routes_exports, {
  AUTHENTICATED_ROUTES: () => AUTHENTICATED_ROUTES,
  PUBLIC_ROUTES: () => PUBLIC_ROUTES,
  isAllowedRoute: () => isAllowedRoute,
  isPublicRoute: () => isPublicRoute
});
module.exports = __toCommonJS(routes_exports);
const PUBLIC_ROUTES = [
  "/auth/sign-in",
  "/auth/sign-up",
  "/auth/sign-out",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/auth/callback/github",
  "/auth/callback/google",
  "/loan-products",
  "/loan-products/options",
  "/health",
  "/docs"
];
const AUTHENTICATED_ROUTES = [
  "/loan-applications",
  "/loan-applications/my",
  "/loan-applications/:id",
  "/loans",
  "/loans/my",
  "/loans/:id",
  "/installments",
  "/installments/:loanId",
  "/payments"
];
function isPublicRoute(path) {
  return PUBLIC_ROUTES.some((route) => {
    if (route === path)
      return true;
    if (route.endsWith("/*")) {
      const baseRoute = route.slice(0, -2);
      return path.startsWith(baseRoute);
    }
    if (path.startsWith("/docs"))
      return true;
    return false;
  });
}
function isAllowedRoute(path) {
  const allRoutes = [...PUBLIC_ROUTES, ...AUTHENTICATED_ROUTES];
  return allRoutes.some((route) => {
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
    if (path.startsWith("/docs"))
      return true;
    return false;
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AUTHENTICATED_ROUTES,
  PUBLIC_ROUTES,
  isAllowedRoute,
  isPublicRoute
});
//# sourceMappingURL=routes.js.map
