import { apiClient } from './axios.client';

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface LoanApplication {
  id: string;
  applicationNumber?: string | null;
  userId: string;
  productId: string;
  productName?: string;
  requestedAmount: string;
  requestedTermMonths?: number;
  term?: string;
  monthlyIncome?: string;
  declaredExpenses?: string | null;
  employmentStatus?: string;
  purpose?: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  decidedAt?: string | null;
}

export interface ApplicationNote {
  id: string;
  applicationId: string;
  authorId: string;
  content: string;
  visibility: 'INTERNAL' | 'CUSTOMER';
  createdAt: string;
  author?: { name: string; email: string };
}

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

export interface CreateLoanApplicationPayload {
  productId: string;
  termId: string;
  requestedAmount: number;
  declaredIncome?: number;
  declaredExpenses?: number;
  purpose?: string;
  documents?: { file: File; documentType: string }[];
}

export const loanApplicationsApi = {
  getMy: async (): Promise<LoanApplication[]> => {
    const { data } = await apiClient.get<{ data: LoanApplication[] }>('/applications/my');
    return data.data;
  },

  getById: async (id: string): Promise<LoanApplication> => {
    const { data } = await apiClient.get<{ data: LoanApplication }>(`/applications/${id}`);
    return data.data;
  },

  create: async (payload: CreateLoanApplicationPayload): Promise<LoanApplication> => {
    const form = new FormData();
    form.append('productId', payload.productId);
    form.append('termId', payload.termId);
    form.append('requestedAmount', String(payload.requestedAmount));
    if (payload.declaredIncome != null) form.append('declaredIncome', String(payload.declaredIncome));
    if (payload.declaredExpenses != null) form.append('declaredExpenses', String(payload.declaredExpenses));
    if (payload.purpose) form.append('purpose', payload.purpose);
    // Append documentType_N fields first so the controller can look them up when it streams files
    if (payload.documents?.length) {
      payload.documents.forEach((doc, i) => form.append(`documentType_${i}`, doc.documentType));
      payload.documents.forEach((doc) => form.append('documents', doc.file));
    }
    const { data } = await apiClient.post<{ data: LoanApplication }>('/applications', form, {
      headers: { 'Content-Type': undefined },
    });
    return data.data;
  },

  getDocuments: async (id: string): Promise<ApplicationDocument[]> => {
    const { data } = await apiClient.get<{ data: ApplicationDocument[] }>(`/applications/${id}/documents`);
    return data.data;
  },

  uploadDocument: async (id: string, file: File, documentType = 'OTHER'): Promise<ApplicationDocument> => {
    const form = new FormData();
    form.append('documentType', documentType);
    form.append('file', file);
    const { data } = await apiClient.post<{ data: ApplicationDocument }>(`/applications/${id}/documents`, form, {
      headers: { 'Content-Type': undefined },
    });
    return data.data;
  },

  cancel: async (id: string): Promise<LoanApplication> => {
    const { data } = await apiClient.patch<{ data: LoanApplication }>(`/applications/${id}/status`, {
      status: 'CANCELLED',
    });
    return data.data;
  },

  getNotes: async (id: string): Promise<ApplicationNote[]> => {
    const { data } = await apiClient.get<{ data: ApplicationNote[] }>(`/applications/${id}/notes`);
    return data.data;
  },
};
