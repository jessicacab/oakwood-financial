import { betterAuth, APIError } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '../db';
import { env } from '../config/env';
import { admin, twoFactor } from "better-auth/plugins"
import { emailService } from './email/email.service';
import { user as userTable } from '../db/schema/auth.schema';
import { checkDiscountingLimits } from '../db/schema/check-discounting.schema';
import { eq } from 'drizzle-orm';

const DEFAULT_CHECK_LIMIT = '10000.00';

export const auth = betterAuth({
  appName: 'Oakwood Financials',
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      '/two-factor/send-otp': {
        window: 5 * 60, // 5 minutes
        max: 1,
      },
    },
  },
  plugins: [
    admin(),
    twoFactor({
      otpOptions: {
        async sendOTP({ user, otp }) {
          if (env.NODE_ENV === 'development') {
            console.log(`[DEV] OTP for ${user.email}: ${otp}`);
            return;
          }
          await emailService.sendOtp(
            user.email,
            user.name ?? user.email,
            otp,
            { expiresInMinutes: 5, purpose: 'two-factor authentication' },
          );
        },
      },
    }),

  ],
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.CLIENT_ORIGIN ?? 'http://localhost:4200', env.MODERATOR_ORIGIN ?? 'http://localhost:3001', env.BACK_OFFICE_ORIGIN ?? 'http://localhost:4201'],
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
      ? {
        github: {
          clientId: env.GITHUB_CLIENT_ID,
          clientSecret: env.GITHUB_CLIENT_SECRET,
        },
      }
      : {}),
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
        },
      }
      : {}),
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // Automatically provision a default check discounting limit for every new client
          await db
            .insert(checkDiscountingLimits)
            .values({
              userId:   user.id,
              maxLimit: DEFAULT_CHECK_LIMIT,
              currency: 'ILS',
            })
            .onConflictDoNothing();
        },
        before: async (user) => {
          // Check unique constraints before insert to return clear error messages
          if (user.idNumber) {
            const existing = await db.select({ id: userTable.id }).from(userTable).where(eq(userTable.idNumber, user.idNumber as string)).limit(1);
            if (existing.length > 0) throw new APIError('UNPROCESSABLE_ENTITY', { message: 'This ID number is already registered.' });
          }
          if (user.phoneNumber) {
            const existing = await db.select({ id: userTable.id }).from(userTable).where(eq(userTable.phoneNumber, user.phoneNumber as string)).limit(1);
            if (existing.length > 0) throw new APIError('UNPROCESSABLE_ENTITY', { message: 'This phone number is already registered.' });
          }

          // OAuth providers only supply `name` — split it into firstName/lastName
          if (!user.firstName && !user.lastName && user.name) {
            const [first, ...rest] = user.name.trim().split(' ');
            return {
              data: {
                ...user,
                firstName: first ?? user.name,
                lastName: (rest.join(' ') || first) ?? user.name,
              },
            };
          }
          return { data: user };
        },
      },
    },
  },
  user: {
    additionalFields: {
      firstName: {
        type: 'string',
        required: true,
        input: true,
      },
      lastName: {
        type: 'string',
        required: true,
        input: true,
      },
      idNumber: {
        type: 'string',
        required: false,
        input: true,
        unique: true,
      },
      phoneNumber: {
        type: 'string',
        required: false,
        input: true,
        unique: true,
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
