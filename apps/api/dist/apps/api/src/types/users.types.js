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
var users_types_exports = {};
__export(users_types_exports, {
  userParamsSchema: () => userParamsSchema,
  userSchema: () => userSchema
});
module.exports = __toCommonJS(users_types_exports);
var import_zod = require("zod");
const userSchema = import_zod.z.object({
  id: import_zod.z.string(),
  name: import_zod.z.string(),
  email: import_zod.z.string().email(),
  emailVerified: import_zod.z.boolean(),
  image: import_zod.z.string().nullable(),
  firstName: import_zod.z.string(),
  lastName: import_zod.z.string(),
  idNumber: import_zod.z.string().nullable(),
  phoneNumber: import_zod.z.string().nullable(),
  createdAt: import_zod.z.string(),
  updatedAt: import_zod.z.string(),
  banned: import_zod.z.boolean().nullable(),
  banReason: import_zod.z.string().nullable(),
  banExpires: import_zod.z.string().nullable()
});
const userParamsSchema = import_zod.z.object({
  id: import_zod.z.string()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  userParamsSchema,
  userSchema
});
//# sourceMappingURL=users.types.js.map
