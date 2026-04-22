import { z } from 'zod';

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  emailVerified: z.boolean(),
  image: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  idNumber: z.string().nullable(),
  phoneNumber: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  banned: z.boolean().nullable(),
  banReason: z.string().nullable(),
  banExpires: z.string().nullable(),
});

export const userParamsSchema = z.object({
  id: z.string(),
});

export type User = z.infer<typeof userSchema>;
export type UserParams = z.infer<typeof userParamsSchema>;
