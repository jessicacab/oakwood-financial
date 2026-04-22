import { z } from 'zod';

// ─── Stats ───────────────────────────────────────────────────────────────────

export const DashboardStatsSchema = z.object({
  totalUsers: z.number().int(),
  activeApplications: z.number().int(),
  pendingReview: z.number().int(),
  approvedThisMonth: z.number().int(),
  rejectedThisMonth: z.number().int(),
  totalLoanVolume: z.number(),
  totalCheckRequests: z.number().int(),
});

export type DashboardStats = z.infer<typeof DashboardStatsSchema>;

// ─── Recent Application ───────────────────────────────────────────────────────

export const DashboardApplicationSchema = z.object({
  id: z.string(),
  applicationNumber: z.string().nullable(),
  userId: z.string(),
  userIdNumber: z.string().nullable(),
  userName: z.string(),
  userEmail: z.string().email(),
  productName: z.string(),
  requestedAmount: z.string(),
  status: z.enum(['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED']),
  submittedAt: z.string().nullable(),
  createdAt: z.string(),
});

export type DashboardApplication = z.infer<typeof DashboardApplicationSchema>;

// ─── Recent User ─────────────────────────────────────────────────────────────

export const DashboardUserSchema = z.object({
  id: z.string(),
  idNumber: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phoneNumber: z.string().nullable(),
  createdAt: z.string(),
  status: z.enum(['verified', 'not_verified']),
});

export type DashboardUser = z.infer<typeof DashboardUserSchema>;

// ─── Recent Check Request ─────────────────────────────────────────────────────

export const DashboardCheckRequestSchema = z.object({
  id: z.string(),
  requestNumber: z.string(),
  userId: z.string(),
  userName: z.string().nullable(),
  userEmail: z.string().nullable(),
  checkAmount: z.string(),
  currency: z.string(),
  checkNumber: z.string(),
  status: z.string(),
  createdAt: z.string(),
});

export type DashboardCheckRequest = z.infer<typeof DashboardCheckRequestSchema>;

// ─── Dashboard Data ───────────────────────────────────────────────────────────

export const DashboardDataSchema = z.object({
  stats: DashboardStatsSchema,
  recentApplications: z.array(DashboardApplicationSchema),
  recentUsers: z.array(DashboardUserSchema),
  recentCheckRequests: z.array(DashboardCheckRequestSchema),
});

export type DashboardData = z.infer<typeof DashboardDataSchema>;
