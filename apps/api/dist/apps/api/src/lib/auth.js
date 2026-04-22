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
var auth_exports = {};
__export(auth_exports, {
  auth: () => auth
});
module.exports = __toCommonJS(auth_exports);
var import_better_auth = require("better-auth");
var import_drizzle = require("better-auth/adapters/drizzle");
var import_db = require("../db");
var import_env = require("../config/env");
var import_plugins = require("better-auth/plugins");
var import_email = require("./email/email.service");
var import_auth = require("../db/schema/auth.schema");
var import_drizzle_orm = require("drizzle-orm");
const auth = (0, import_better_auth.betterAuth)({
  appName: "Oakwood Financials",
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/two-factor/send-otp": {
        window: 5 * 60,
        // 5 minutes
        max: 1
      }
    }
  },
  plugins: [
    (0, import_plugins.admin)(),
    (0, import_plugins.twoFactor)({
      otpOptions: {
        async sendOTP({ user, otp }) {
          console.log(user);
          await import_email.emailService.sendOtp(
            user.email,
            user.name ?? user.email,
            otp,
            { expiresInMinutes: 5, purpose: "two-factor authentication" }
          );
        }
      }
    })
  ],
  database: (0, import_drizzle.drizzleAdapter)(import_db.db, {
    provider: "pg"
  }),
  secret: import_env.env.BETTER_AUTH_SECRET,
  trustedOrigins: [import_env.env.CLIENT_ORIGIN ?? "http://localhost:4200", import_env.env.MODERATOR_ORIGIN ?? "http://localhost:3001", import_env.env.BACK_OFFICE_ORIGIN ?? "http://localhost:4201"],
  emailAndPassword: {
    enabled: true
  },
  socialProviders: {
    ...import_env.env.GITHUB_CLIENT_ID && import_env.env.GITHUB_CLIENT_SECRET ? {
      github: {
        clientId: import_env.env.GITHUB_CLIENT_ID,
        clientSecret: import_env.env.GITHUB_CLIENT_SECRET
      }
    } : {},
    ...import_env.env.GOOGLE_CLIENT_ID && import_env.env.GOOGLE_CLIENT_SECRET ? {
      google: {
        clientId: import_env.env.GOOGLE_CLIENT_ID,
        clientSecret: import_env.env.GOOGLE_CLIENT_SECRET
      }
    } : {}
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.idNumber) {
            const existing = await import_db.db.select({ id: import_auth.user.id }).from(import_auth.user).where((0, import_drizzle_orm.eq)(import_auth.user.idNumber, user.idNumber)).limit(1);
            if (existing.length > 0)
              throw new import_better_auth.APIError("UNPROCESSABLE_ENTITY", { message: "This ID number is already registered." });
          }
          if (user.phoneNumber) {
            const existing = await import_db.db.select({ id: import_auth.user.id }).from(import_auth.user).where((0, import_drizzle_orm.eq)(import_auth.user.phoneNumber, user.phoneNumber)).limit(1);
            if (existing.length > 0)
              throw new import_better_auth.APIError("UNPROCESSABLE_ENTITY", { message: "This phone number is already registered." });
          }
          if (!user.firstName && !user.lastName && user.name) {
            const [first, ...rest] = user.name.trim().split(" ");
            return {
              data: {
                ...user,
                firstName: first ?? user.name,
                lastName: (rest.join(" ") || first) ?? user.name
              }
            };
          }
          return { data: user };
        }
      }
    }
  },
  user: {
    additionalFields: {
      firstName: {
        type: "string",
        required: true,
        input: true
      },
      lastName: {
        type: "string",
        required: true,
        input: true
      },
      idNumber: {
        type: "string",
        required: false,
        input: true,
        unique: true
      },
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
        unique: true
      }
    }
  }
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  auth
});
//# sourceMappingURL=auth.js.map
