import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/api';

export const USER_KEYS = {
  all: ['users'] as const,
  byId: (id: string) => ['users', id] as const,
  applications: (id: string) => ['users', id, 'applications'] as const,
};

export function useUsers() {
  return useQuery({
    queryKey: USER_KEYS.all,
    queryFn: () => usersApi.getAll(),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: USER_KEYS.byId(id),
    queryFn: () => usersApi.getById(id),
    enabled: !!id,
  });
}

export function useUserApplications(userId: string) {
  return useQuery({
    queryKey: USER_KEYS.applications(userId),
    queryFn: () => usersApi.getApplicationsByUser(userId),
    enabled: !!userId,
  });
}
