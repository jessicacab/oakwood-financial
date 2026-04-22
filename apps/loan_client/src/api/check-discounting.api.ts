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

export interface CheckDocument {
  id: string;
  requestId: string;
  documentType: string;
  status: DocumentStatus;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  rejectionReason?: string | null;
  uploadedAt: string;
  signedUrl?: string | null;
}

export interface CheckRequest {
  id: string;
  requestNumber: string;
  userId: string;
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

export interface CheckLimitSnapshot {
  maxLimit: number;
  usedAmount: number;
  available: number;
  totalDiscounted: number;
  isBlocked: boolean;
  blockedReason?: string | null;
  currency: string;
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

export interface CheckNotification {
  id: string;
  requestId?: string | null;
  subject: string;
  body: string;
  isRead: boolean;
  readAt?: string | null;
  sentAt: string;
}

export interface SubmitCheckRequestPayload {
  checkAmount: number;
  checkDate: string;
  checkNumber: string;
  checkType: CheckType;
  issuerName: string;
  bankName: string;
  currency?: string;
  additionalNotes?: string;
  file?: File;
  documentType?: string;
}

export const checkDiscountingApi = {
  getMyRequests: async (): Promise<CheckRequest[]> => {
    const { data } = await apiClient.get<{ data: CheckRequest[] }>('/check-discounting');
    return data.data;
  },

  getMyRequestById: async (id: string): Promise<CheckRequest> => {
    const { data } = await apiClient.get<{ data: CheckRequest }>(`/check-discounting/${id}`);
    return data.data;
  },

  submitRequest: async (payload: SubmitCheckRequestPayload): Promise<CheckRequest> => {
    const form = new FormData();
    form.append('checkAmount', String(payload.checkAmount));
    form.append('checkDate', payload.checkDate);
    form.append('checkNumber', payload.checkNumber);
    form.append('checkType', payload.checkType);
    form.append('issuerName', payload.issuerName);
    form.append('bankName', payload.bankName);
    if (payload.currency) form.append('currency', payload.currency);
    if (payload.additionalNotes) form.append('additionalNotes', payload.additionalNotes);
    if (payload.file) {
      form.append('documentType', payload.documentType ?? 'CHECK_SCAN');
      form.append('file', payload.file);
    }
    const { data } = await apiClient.post<{ data: CheckRequest }>('/check-discounting', form, {
      headers: { 'Content-Type': undefined },
    });
    return data.data;
  },

  cancelRequest: async (id: string): Promise<CheckRequest> => {
    const { data } = await apiClient.patch<{ data: CheckRequest }>(`/check-discounting/${id}/cancel`);
    return data.data;
  },

  getMyLimit: async (): Promise<CheckLimitSnapshot> => {
    const { data } = await apiClient.get<{ data: CheckLimitSnapshot }>('/check-discounting/limit');
    return data.data;
  },

  getNotes: async (id: string): Promise<CheckNote[]> => {
    const { data } = await apiClient.get<{ data: CheckNote[] }>(`/check-discounting/${id}/notes`);
    return data.data;
  },

  getNotifications: async (): Promise<CheckNotification[]> => {
    const { data } = await apiClient.get<{ data: CheckNotification[] }>('/check-discounting/notifications');
    return data.data;
  },

  markNotificationRead: async (id: string): Promise<void> => {
    await apiClient.patch(`/check-discounting/notifications/${id}/read`);
  },

  uploadDocument: async (requestId: string, file: File, documentType = 'OTHER'): Promise<void> => {
    const form = new FormData();
    form.append('documentType', documentType);
    form.append('file', file);
    await apiClient.post(`/check-discounting/${requestId}/documents`, form, {
      headers: { 'Content-Type': undefined },
    });
  },

  getDocuments: async (id: string): Promise<CheckDocument[]> => {
    const { data } = await apiClient.get<{ data: CheckDocument[] }>(`/check-discounting/${id}/documents`);
    return data.data;
  },
};
