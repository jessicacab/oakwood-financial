import { apiClient } from './axios.client';
import type { UserLoan, LoanInstallment, UpdateUserLoanStatusPayload } from '@/types/user-loan.types';

export const userLoansApi = {
  getAll: async (): Promise<UserLoan[]> => {
    const { data } = await apiClient.get<{ data: UserLoan[] }>('/user-loans');
    return data.data;
  },

  getById: async (id: string): Promise<UserLoan> => {
    const { data } = await apiClient.get<{ data: UserLoan }>(`/user-loans/${id}`);
    return data.data;
  },

  updateStatus: async ({ id, status }: UpdateUserLoanStatusPayload): Promise<UserLoan> => {
    const { data } = await apiClient.patch<{ data: UserLoan }>(`/user-loans/${id}/status`, { status });
    return data.data;
  },

  getInstallments: async (loanId: string): Promise<LoanInstallment[]> => {
    const { data } = await apiClient.get<{ data: LoanInstallment[] }>(`/installments/loan/${loanId}`);
    return data.data;
  },
};
