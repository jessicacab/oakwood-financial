import { apiClient } from './axios.client';
import type {
  LoanProduct,
  LoanProductTerm,
  CreateLoanProductPayload,
  UpdateLoanProductPayload,
  CreateLoanProductTermPayload,
  UpdateLoanProductTermPayload,
} from '@/types/loan-product.types';

export const loanProductsApi = {
  getAll: async (): Promise<LoanProduct[]> => {
    const { data } = await apiClient.get<{ data: LoanProduct[] }>('/loan-products');
    return data.data;
  },

  getById: async (id: string): Promise<LoanProduct> => {
    const { data } = await apiClient.get<{ data: LoanProduct }>(`/loan-products/${id}`);
    return data.data;
  },

  create: async (payload: CreateLoanProductPayload): Promise<LoanProduct> => {
    const { data } = await apiClient.post<{ data: LoanProduct }>('/loan-products', payload);
    return data.data;
  },

  update: async ({ id, ...payload }: UpdateLoanProductPayload): Promise<LoanProduct> => {
    const { data } = await apiClient.patch<{ data: LoanProduct }>(`/loan-products/${id}`, payload);
    return data.data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/loan-products/${id}`);
  },

  // ─── Terms ────────────────────────────────────────────────────────────────

  getTerms: async (productId: string): Promise<LoanProductTerm[]> => {
    const { data } = await apiClient.get<{ data: LoanProductTerm[] }>(`/loan-products/${productId}/terms`);
    return data.data;
  },

  addTerm: async (productId: string, payload: CreateLoanProductTermPayload): Promise<LoanProductTerm> => {
    const { data } = await apiClient.post<{ data: LoanProductTerm }>(`/loan-products/${productId}/terms`, payload);
    return data.data;
  },

  updateTerm: async (productId: string, { termId, ...payload }: UpdateLoanProductTermPayload): Promise<LoanProductTerm> => {
    const { data } = await apiClient.patch<{ data: LoanProductTerm }>(`/loan-products/${productId}/terms/${termId}`, payload);
    return data.data;
  },

  deleteTerm: async (productId: string, termId: string): Promise<void> => {
    await apiClient.delete(`/loan-products/${productId}/terms/${termId}`);
  },
};

