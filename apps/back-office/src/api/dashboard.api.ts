import { apiClient } from './axios.client';
import type { DashboardData } from '@/types/dashboard.types';

export const dashboardApi = {
  get: async (): Promise<DashboardData> => {
    const { data } = await apiClient.get<{ data: DashboardData }>('/dashboard');
    return data.data;
  },
};
