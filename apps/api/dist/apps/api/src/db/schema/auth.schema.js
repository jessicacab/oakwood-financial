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
var auth_schema_exports = {};
__export(auth_schema_exports, {
  account: () => account,
  accountRelations: () => accountRelations,
  session: () => session,
  sessionRelations: () => sessionRelations,
  twoFactor: () => twoFactor,
  twoFactorRelations: () => twoFactorRelations,
  user: () => user,
  userRelations: () => userRelations,
  verification: () => verification
});
module.exports = __toCommonJS(auth_schema_exports);
var import_drizzle_orm = require("drizzle-orm");
var import_pg_core = require("drizzle-orm/pg-core");
const user = (0, import_pg_core.pgTable)("user", {
  id: (0, import_pg_core.text)("id").primaryKey(),
  name: (0, import_pg_core.text)("name").notNull(),
  email: (0, import_pg_core.text)("email").notNull().unique(),
  emailVerified: (0, import_pg_core.boolean)("email_verified").default(false).notNull(),
  image: (0, import_pg_core.text)("image"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow().$onUpdate(() => /* @__PURE__ */ new Date()).notNull(),
  role: (0, import_pg_core.text)("role"),
  banned: (0, import_pg_core.boolean)("banned").default(false),
  banReason: (0, import_pg_core.text)("ban_reason"),
  banExpires: (0, import_pg_core.timestamp)("ban_expires"),
  twoFactorEnabled: (0, import_pg_core.boolean)("two_factor_enabled").default(true),
  firstName: (0, import_pg_core.text)("first_name").notNull(),
  lastName: (0, import_pg_core.text)("last_name").notNull(),
  idNumber: (0, import_pg_core.text)("id_number").unique(),
  phoneNumber: (0, import_pg_core.text)("phone_number").unique()
});
const session = (0, import_pg_core.pgTable)(
  "session",
  {
    id: (0, import_pg_core.text)("id").primaryKey(),
    expiresAt: (0, import_pg_core.timestamp)("expires_at").notNull(),
    token: (0, import_pg_core.text)("token").notNull().unique(),
    createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull(),
    updatedAt: (0, import_pg_core.timestamp)("updated_at").$onUpdate(() => /* @__PURE__ */ new Date()).notNull(),
    ipAddress: (0, import_pg_core.text)("ip_address"),
    userAgent: (0, import_pg_core.text)("user_agent"),
    userId: (0, import_pg_core.text)("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: (0, import_pg_core.text)("impersonated_by")
  },
  (table) => [(0, import_pg_core.index)("session_userId_idx").on(table.userId)]
);
const account = (0, import_pg_core.pgTable)(
  "account",
  {
    id: (0, import_pg_core.text)("id").primaryKey(),
    accountId: (0, import_pg_core.text)("account_id").notNull(),
    providerId: (0, import_pg_core.text)("provider_id").notNull(),
    userId: (0, import_pg_core.text)("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    accessToken: (0, import_pg_core.text)("access_token"),
    refreshToken: (0, import_pg_core.text)("refresh_token"),
    idToken: (0, import_pg_core.text)("id_token"),
    accessTokenExpiresAt: (0, import_pg_core.timestamp)("access_token_expires_at"),
    refreshTokenExpiresAt: (0, import_pg_core.timestamp)("refresh_token_expires_at"),
    scope: (0, import_pg_core.text)("scope"),
    password: (0, import_pg_core.text)("password"),
    createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull(),
    updatedAt: (0, import_pg_core.timestamp)("updated_at").$onUpdate(() => /* @__PURE__ */ new Date()).notNull()
  },
  (table) => [(0, import_pg_core.index)("account_userId_idx").on(table.userId)]
);
const verification = (0, import_pg_core.pgTable)(
  "verification",
  {
    id: (0, import_pg_core.text)("id").primaryKey(),
    identifier: (0, import_pg_core.text)("identifier").notNull(),
    value: (0, import_pg_core.text)("value").notNull(),
    expiresAt: (0, import_pg_core.timestamp)("expires_at").notNull(),
    createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull(),
    updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow().$onUpdate(() => /* @__PURE__ */ new Date()).notNull()
  },
  (table) => [(0, import_pg_core.index)("verification_identifier_idx").on(table.identifier)]
);
const twoFactor = (0, import_pg_core.pgTable)(
  "two_factor",
  {
    id: (0, import_pg_core.text)("id").primaryKey(),
    secret: (0, import_pg_core.text)("secret").notNull(),
    backupCodes: (0, import_pg_core.text)("backup_codes").notNull(),
    userId: (0, import_pg_core.text)("user_id").notNull().references(() => user.id, { onDelete: "cascade" })
  },
  (table) => [
    (0, import_pg_core.index)("twoFactor_secret_idx").on(table.secret),
    (0, import_pg_core.index)("twoFactor_userId_idx").on(table.userId)
  ]
);
const userRelations = (0, import_drizzle_orm.relations)(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  twoFactors: many(twoFactor)
}));
const sessionRelations = (0, import_drizzle_orm.relations)(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id]
  })
}));
const accountRelations = (0, import_drizzle_orm.relations)(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id]
  })
}));
const twoFactorRelations = (0, import_drizzle_orm.relations)(twoFactor, ({ one }) => ({
  user: one(user, {
    fields: [twoFactor.userId],
    references: [user.id]
  })
}));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  account,
  accountRelations,
  session,
  sessionRelations,
  twoFactor,
  twoFactorRelations,
  user,
  userRelations,
  verification
});
//# sourceMappingURL=auth.schema.js.map
