import { apiClient } from './axios.client';

export type CheckStatus =
  | 'PENDING'
  | 'IN_PROCESS'
  | 'WAITING_FOR_DOCUMENTS'
  | 'FOLLOW_UP_LATER'
  | 'LIMIT_EXCEEDED'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED';

export type CheckType = 'PERSONAL' | 'BUSINESS';
export type DocumentStatus = 'UPLOADED' | 'VERIFIED' | 'REJECTED';

export interface CheckRequest {
  id: string;
  requestNumber: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  status: CheckStatus;
  checkAmount: string;
  currency: string;
  checkDate: string;
  checkNumber: string;
  checkType: CheckType;
  issuerName: string;
  bankName: string;
  additionalNotes?: string | null;
  limitAtSubmission?: string | null;
  usedAtSubmission?: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
}

export interface CheckDocument {
  id: string;
  requestId: string;
  userId: string;
  documentType: string;
  status: DocumentStatus;
  storageKey: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  rejectionReason?: string | null;
  verifiedBy?: string | null;
  uploadedAt: string;
  verifiedAt?: string | null;
  signedUrl?: string | null;
}

export interface CheckNote {
  id: string;
  requestId: string;
  authorId: string;
  authorName: string;
  content: string;
  visibility: 'INTERNAL' | 'CUSTOMER';
  isTask: boolean;
  taskDueDate?: string | null;
  taskDone: boolean;
  taskDoneAt?: string | null;
  createdAt: string;
}

export interface CheckAuditLog {
  id: string;
  event: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  actorName?: string | null;
}

export interface CheckLimitRecord {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  maxLimit: string;
  currency: string;
  isBlocked: boolean;
  blockedReason?: string | null;
  updatedAt: string;
}

export interface CheckLimitSnapshot {
  maxLimit: number;
  usedAmount: number;
  available: number;
  totalDiscounted: number;
  isBlocked: boolean;
  blockedReason?: string | null;
  currency: string;
}

export interface AdminCheckListFilters {
  search?: string;
  status?: string;
  limitExceeded?: boolean;
  userId?: string;
  page?: number;
  pageSize?: number;
}

export const checkDiscountingAdminApi = {
  // Requests
  getAll: async (filters: AdminCheckListFilters = {}): Promise<CheckRequest[]> => {
    const params = new URLSearchParams();
    if (filters.search)        params.set('search', filters.search);
    if (filters.status)        params.set('status', filters.status);
    if (filters.limitExceeded) params.set('limitExceeded', 'true');
    if (filters.userId)        params.set('userId', filters.userId);
    if (filters.page)          params.set('page', String(filters.page));
    if (filters.pageSize)      params.set('pageSize', String(filters.pageSize));
    const { data } = await apiClient.get<{ data: CheckRequest[] }>(
      `/check-discounting?${params.toString()}`,
    );
    return data.data;
  },

  getById: async (id: string): Promise<CheckRequest> => {
    const { data } = await apiClient.get<{ data: CheckRequest }>(`/check-discounting/${id}`);
    return data.data;
  },

  updateStatus: async (id: string, status: CheckStatus, reason?: string): Promise<CheckRequest> => {
    const { data } = await apiClient.patch<{ data: CheckRequest }>(
      `/check-discounting/${id}/status`,
      { status, reason },
    );
    return data.data;
  },

  // Notes
  getNotes: async (id: string): Promise<CheckNote[]> => {
    const { data } = await apiClient.get<{ data: CheckNote[] }>(`/check-discounting/${id}/notes`);
    return data.data;
  },

  addNote: async (id: string, content: string, visibility: 'INTERNAL' | 'CUSTOMER', isTask?: boolean, taskDueDate?: string): Promise<CheckNote> => {
    const { data } = await apiClient.post<{ data: CheckNote }>(
      `/check-discounting/${id}/notes`,
      { content, visibility, isTask, taskDueDate },
    );
    return data.data;
  },

  markTaskDone: async (requestId: string, noteId: string): Promise<void> => {
    await apiClient.patch(`/check-discounting/${requestId}/notes/${noteId}/done`);
  },

  // Documents
  getDocuments: async (id: string): Promise<CheckDocument[]> => {
    const { data } = await apiClient.get<{ data: CheckDocument[] }>(`/check-discounting/${id}/documents`);
    return data.data;
  },

  verifyDocument: async (requestId: string, docId: string, status: 'VERIFIED' | 'REJECTED', rejectionReason?: string): Promise<CheckDocument> => {
    const { data } = await apiClient.patch<{ data: CheckDocument }>(
      `/check-discounting/${requestId}/documents/${docId}/status`,
      { status, rejectionReason },
    );
    return data.data;
  },

  // Audit
  getAuditLogs: async (id: string): Promise<CheckAuditLog[]> => {
    const { data } = await apiClient.get<{ data: CheckAuditLog[] }>(`/check-discounting/${id}/audit`);
    return data.data;
  },

  // Limits
  getAllLimits: async (): Promise<CheckLimitRecord[]> => {
    const { data } = await apiClient.get<{ data: CheckLimitRecord[] }>('/check-discounting/limits');
    return data.data;
  },

  getUserLimit: async (userId: string): Promise<CheckLimitSnapshot> => {
    const { data } = await apiClient.get<{ data: CheckLimitSnapshot }>(`/check-discounting/limits/${userId}`);
    return data.data;
  },

  setLimit: async (userId: string, maxLimit: number, currency: string, isBlocked?: boolean, blockedReason?: string): Promise<CheckLimitRecord> => {
    const { data } = await apiClient.post<{ data: CheckLimitRecord }>(
      `/check-discounting/limits/${userId}`,
      { maxLimit, currency, isBlocked, blockedReason },
    );
    return data.data;
  },

  getLimitAuditLogs: async (userId: string): Promise<CheckAuditLog[]> => {
    const { data } = await apiClient.get<{ data: CheckAuditLog[] }>(`/check-discounting/limits/${userId}/audit`);
    return data.data;
  },
};
