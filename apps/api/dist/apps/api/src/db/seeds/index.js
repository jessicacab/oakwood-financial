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
var import_dotenv = require("dotenv");
var import_fs = require("fs");
var import_path = require("path");
function loadEnv() {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  if (nodeEnv === "production") {
    (0, import_dotenv.config)();
    return;
  }
  const possibleEnvFiles = [
    (0, import_path.resolve)(process.cwd(), "apps/api/.env"),
    (0, import_path.resolve)(process.cwd(), ".env")
  ];
  for (const envPath of possibleEnvFiles) {
    if ((0, import_fs.existsSync)(envPath)) {
      (0, import_dotenv.config)({ path: envPath });
      console.log(`Loaded env from: ${envPath}`);
      return;
    }
  }
  (0, import_dotenv.config)();
  console.log("Loaded env using default dotenv behavior");
}
async function main() {
  loadEnv();
  console.log("\u{1F680} Running seeders...\n");
  console.log(`NODE_ENV: ${process.env.NODE_ENV ?? "development"}`);
  const { seedUsers } = await import("./users.seed.js");
  const { seedLoanProducts } = await import("./loan-products.seed.js");
  const { seedLoanApplications } = await import("./loan-applications.seed.js");
  const { backfillApplicationNumbers, backfillLoanNumbers } = await import("./backfill-numbers.seed.js");
  await seedUsers();
  await seedLoanProducts();
  await seedLoanApplications();
  console.log("\n\u{1F522} Backfilling reference numbers...");
  await backfillApplicationNumbers();
  await backfillLoanNumbers();
  console.log("\n\u2705 All seeders completed.");
  process.exit(0);
}
main().catch((err) => {
  console.error("\u274C Seeder failed:", err);
  process.exit(1);
});
//# sourceMappingURL=index.js.map
