import { z } from 'zod';
export declare const userSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    email: z.ZodString;
    emailVerified: z.ZodBoolean;
    image: z.ZodNullable<z.ZodString>;
    firstName: z.ZodString;
    lastName: z.ZodString;
    idNumber: z.ZodNullable<z.ZodString>;
    phoneNumber: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    banned: z.ZodNullable<z.ZodBoolean>;
    banReason: z.ZodNullable<z.ZodString>;
    banExpires: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
export declare const userParamsSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export type User = z.infer<typeof userSchema>;
export type UserParams = z.infer<typeof userParamsSchema>;
//# sourceMappingURL=users.types.d.ts.map