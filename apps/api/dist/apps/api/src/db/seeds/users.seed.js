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
var users_seed_exports = {};
__export(users_seed_exports, {
  seedUsers: () => seedUsers
});
module.exports = __toCommonJS(users_seed_exports);
var import_auth = require("../../lib/auth");
const USERS = [
  {
    email: "admin@loanapp.com",
    password: "Admin1234!",
    name: "Admin User",
    firstName: "Admin",
    lastName: "User",
    idNumber: "ADMIN-001",
    phoneNumber: "+10000000001"
  },
  {
    email: "borrower@loanapp.com",
    password: "Borrower1234!",
    name: "John Borrower",
    firstName: "John",
    lastName: "Borrower",
    idNumber: "BORROW-001",
    phoneNumber: "+10000000002"
  }
];
async function seedUsers() {
  console.log("\u{1F464} Seeding users...");
  for (const u of USERS) {
    try {
      await import_auth.auth.api.signUpEmail({
        body: {
          email: u.email,
          password: u.password,
          name: u.name,
          firstName: u.firstName,
          lastName: u.lastName,
          idNumber: u.idNumber,
          phoneNumber: u.phoneNumber
        }
      });
      console.log(`   \u2714 Created: ${u.email}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("already exists") || msg.includes("unique") || msg.includes("duplicate")) {
        console.log(`   \u26A0 Skipped (already exists): ${u.email}`);
      } else {
        throw err;
      }
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  seedUsers
});
//# sourceMappingURL=users.seed.js.map
