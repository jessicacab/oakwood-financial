import { apiClient } from './axios.client';
import type {
  LoanApplication,
  ApplicationNote,
  CreateLoanApplicationPayload,
  UpdateLoanApplicationPayload,
  UpdateLoanApplicationStatusPayload,
} from '@/types/loan-application.types';

export interface ApplicationDocument {
  id: string;
  applicationId: string | null;
  loanId: string | null;
  type: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: 'UPLOADED' | 'VERIFIED' | 'REJECTED';
  uploadedBy: string;
  uploadedAt: string;
  signedUrl: string | null;
}

export const loanApplicationsApi = {
  getAll: async (): Promise<LoanApplication[]> => {
    const { data } = await apiClient.get<{ data: LoanApplication[] }>('/loan-applications');
    return data.data;
  },

  getById: async (id: string): Promise<LoanApplication> => {
    const { data } = await apiClient.get<{ data: LoanApplication }>(`/loan-applications/${id}`);
    return data.data;
  },

  create: async (payload: CreateLoanApplicationPayload): Promise<LoanApplication> => {
    const { data } = await apiClient.post<{ data: LoanApplication }>('/loan-applications', payload);
    return data.data;
  },

  update: async ({ id, ...payload }: UpdateLoanApplicationPayload): Promise<LoanApplication> => {
    const { data } = await apiClient.patch<{ data: LoanApplication }>(`/loan-applications/${id}`, payload);
    return data.data;
  },

  updateStatus: async ({ id, status }: UpdateLoanApplicationStatusPayload): Promise<LoanApplication> => {
    const { data } = await apiClient.patch<{ data: LoanApplication }>(`/loan-applications/${id}/status`, { status });
    return data.data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/loan-applications/${id}`);
  },

  getNotes: async (applicationId: string): Promise<ApplicationNote[]> => {
    const { data } = await apiClient.get<{ data: ApplicationNote[] }>(`/loan-applications/${applicationId}/notes`);
    return data.data;
  },

  addNote: async (applicationId: string, content: string, visibility: 'INTERNAL' | 'CUSTOMER' = 'INTERNAL'): Promise<ApplicationNote> => {
    const { data } = await apiClient.post<{ data: ApplicationNote }>(`/loan-applications/${applicationId}/notes`, { content, visibility });
    return data.data;
  },

  getDocuments: async (applicationId: string): Promise<ApplicationDocument[]> => {
    const { data } = await apiClient.get<{ data: ApplicationDocument[] }>(`/loan-applications/${applicationId}/documents`);
    return data.data;
  },
};
