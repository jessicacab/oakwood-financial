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
var env_exports = {};
__export(env_exports, {
  env: () => env
});
module.exports = __toCommonJS(env_exports);
var import_zod = require("zod");
var import_dotenv = require("dotenv");
var import_path = require("path");
(0, import_dotenv.config)({ path: (0, import_path.resolve)(__dirname, "../.env") });
const envSchema = import_zod.z.object({
  NODE_ENV: import_zod.z.enum(["development", "production", "test"]).default("development"),
  HOST: import_zod.z.string().default("localhost"),
  PORT: import_zod.z.coerce.number().default(3001),
  API_URL: import_zod.z.string().url().default("http://localhost:3000"),
  CLIENT_ORIGIN: import_zod.z.string().url().optional().default("http://localhost:4201")
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("\u274C Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}
const env = parsed.data;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  env
});
//# sourceMappingURL=env.js.map
