import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { checkDiscountingApi } from '@/api/check-discounting.api';
import type { SubmitCheckRequestPayload } from '@/api/check-discounting.api';

export const CHECK_KEYS = {
  myRequests:    ['check-discounting'] as const,
  byId:          (id: string) => ['check-discounting', id] as const,
  limit:         ['check-discounting', 'limit'] as const,
  notes:         (id: string) => ['check-discounting', id, 'notes'] as const,
  documents:     (id: string) => ['check-discounting', id, 'documents'] as const,
  notifications: ['check-discounting', 'notifications'] as const,
};

export function useMyCheckRequests() {
  return useQuery({
    queryKey: CHECK_KEYS.myRequests,
    queryFn: () => checkDiscountingApi.getMyRequests(),
  });
}

export function useMyCheckRequest(id: string) {
  return useQuery({
    queryKey: CHECK_KEYS.byId(id),
    queryFn: () => checkDiscountingApi.getMyRequestById(id),
    enabled: !!id,
  });
}

export function useMyCheckLimit() {
  return useQuery({
    queryKey: CHECK_KEYS.limit,
    queryFn: () => checkDiscountingApi.getMyLimit(),
  });
}

export function useCheckNotes(id: string) {
  return useQuery({
    queryKey: CHECK_KEYS.notes(id),
    queryFn: () => checkDiscountingApi.getNotes(id),
    enabled: !!id,
  });
}

export function useMyCheckDocuments(id: string) {
  return useQuery({
    queryKey: CHECK_KEYS.documents(id),
    queryFn: () => checkDiscountingApi.getDocuments(id),
    enabled: !!id,
  });
}

export function useCheckNotifications() {
  return useQuery({
    queryKey: CHECK_KEYS.notifications,
    queryFn: () => checkDiscountingApi.getNotifications(),
  });
}

export function useSubmitCheckRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitCheckRequestPayload) =>
      checkDiscountingApi.submitRequest(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CHECK_KEYS.myRequests });
      qc.invalidateQueries({ queryKey: CHECK_KEYS.limit });
    },
  });
}

export function useCancelCheckRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => checkDiscountingApi.cancelRequest(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: CHECK_KEYS.myRequests });
      qc.invalidateQueries({ queryKey: CHECK_KEYS.byId(id) });
      qc.invalidateQueries({ queryKey: CHECK_KEYS.limit });
    },
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => checkDiscountingApi.markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: CHECK_KEYS.notifications }),
  });
}

export function useUploadCheckDocument(requestId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, documentType }: { file: File; documentType: string }) =>
      checkDiscountingApi.uploadDocument(requestId, file, documentType),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CHECK_KEYS.documents(requestId) });
    },
  });
}
