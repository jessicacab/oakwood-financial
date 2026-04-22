import { apiClient } from './axios.client';
import type { User } from '@/types/user.types';
import type { LoanApplication } from '@/types/loan-application.types';

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const { data } = await apiClient.get<{ data: User[] }>('/users');
    return data.data;
  },

  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get<{ data: User }>(`/users/${id}`);
    return data.data;
  },

  getApplicationsByUser: async (userId: string): Promise<LoanApplication[]> => {
    const { data } = await apiClient.get<{ data: LoanApplication[] }>(`/users/${userId}/applications`);
    return data.data;
  },
};
