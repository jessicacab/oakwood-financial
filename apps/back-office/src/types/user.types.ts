import { z } from 'zod';

export const ApplicationNoteSchema = z.object({
  id: z.string(),
  applicationId: z.string(),
  authorId: z.string(),
  content: z.string(),
  createdAt: z.string(),
  author: z.object({
    name: z.string(),
    email: z.string(),
  }),
});

export type ApplicationNote = z.infer<typeof ApplicationNoteSchema>;

export const UserSchema = z.object({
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
  comments: z.array(ApplicationNoteSchema).optional(),
});

export type User = z.infer<typeof UserSchema>;
