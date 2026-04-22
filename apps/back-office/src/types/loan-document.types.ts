import { z } from 'zod';

export const LoanDocumentSchema = z.object({
  id: z.string(),
  loanApplicationId: z.string(),
  name: z.string(),
  url: z.string().url(),
  mimeType: z.string(),
  sizeBytes: z.number().nonnegative(),
  uploadedAt: z.string(),
});

export type LoanDocument = z.infer<typeof LoanDocumentSchema>;
