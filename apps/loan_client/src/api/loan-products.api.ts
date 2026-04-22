import { apiClient } from './axios.client';

export interface LoanProduct {
  id: string;
  name: string;
  currency: string;
  minAmount: string;
  maxAmount: string;
  originationFee: string;
  lateFeeFixed: string;
  lateFeeDailyRate: string;
  gracePeriodDays: number;
  isActive: boolean;
  createdAt: string;
}

export interface LoanProductTerm {
  id: string;
  productId: string;
  termMonths: number;
  interestRate: string; // monthly rate, e.g. "0.0250" = 2.5%
  isActive: boolean;
  createdAt: string;
}

export const loanProductsApi = {
  getAll: async (): Promise<LoanProduct[]> => {
    const { data } = await apiClient.get<{ data: LoanProduct[] }>('/products');
    return data.data;
  },

  getById: async (id: string): Promise<LoanProduct> => {
    const { data } = await apiClient.get<{ data: LoanProduct }>(`/products/${id}`);
    return data.data;
  },

  getTerms: async (productId: string): Promise<LoanProductTerm[]> => {
    const { data } = await apiClient.get<{ data: LoanProductTerm[] }>(`/products/${productId}/terms`);
    return data.data;
  },
};
