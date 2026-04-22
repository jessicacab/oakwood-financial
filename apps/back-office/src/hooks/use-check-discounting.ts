import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { checkDiscountingAdminApi } from '@/api/check-discounting.api';
import type { AdminCheckListFilters, CheckStatus } from '@/api/check-discounting.api';

export const CHECK_ADMIN_KEYS = {
  all:        (filters: AdminCheckListFilters) => ['admin-checks', filters] as const,
  byId:       (id: string) => ['admin-checks', id] as const,
  notes:      (id: string) => ['admin-checks', id, 'notes'] as const,
  documents:  (id: string) => ['admin-checks', id, 'documents'] as const,
  audit:      (id: string) => ['admin-checks', id, 'audit'] as const,
  limits:     ['admin-check-limits'] as const,
  userLimit:  (userId: string) => ['admin-check-limits', userId] as const,
  limitAudit: (userId: string) => ['admin-check-limits', userId, 'audit'] as const,
  byUser:     (userId: string) => ['admin-checks', 'user', userId] as const,
};

export function useCheckRequests(filters: AdminCheckListFilters = {}) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.all(filters),
    queryFn: () => checkDiscountingAdminApi.getAll(filters),
  });
}

export function useCheckRequest(id: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.byId(id),
    queryFn: () => checkDiscountingAdminApi.getById(id),
    enabled: !!id,
  });
}

export function useUserCheckRequests(userId: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.byUser(userId),
    queryFn: () => checkDiscountingAdminApi.getAll({ userId, pageSize: 100 }),
    enabled: !!userId,
  });
}

export function useCheckNotes(id: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.notes(id),
    queryFn: () => checkDiscountingAdminApi.getNotes(id),
    enabled: !!id,
  });
}

export function useCheckDocuments(id: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.documents(id),
    queryFn: () => checkDiscountingAdminApi.getDocuments(id),
    enabled: !!id,
  });
}

export function useCheckAuditLogs(id: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.audit(id),
    queryFn: () => checkDiscountingAdminApi.getAuditLogs(id),
    enabled: !!id,
  });
}

export function useAllCheckLimits() {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.limits,
    queryFn: () => checkDiscountingAdminApi.getAllLimits(),
  });
}

export function useCheckUserLimit(userId: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.userLimit(userId),
    queryFn: () => checkDiscountingAdminApi.getUserLimit(userId),
    enabled: !!userId,
  });
}

export function useCheckLimitAuditLogs(userId: string) {
  return useQuery({
    queryKey: CHECK_ADMIN_KEYS.limitAudit(userId),
    queryFn: () => checkDiscountingAdminApi.getLimitAuditLogs(userId),
    enabled: !!userId,
  });
}

export function useUpdateCheckStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ status, reason }: { status: CheckStatus; reason?: string }) =>
      checkDiscountingAdminApi.updateStatus(id, status, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.byId(id) });
      qc.invalidateQueries({ queryKey: ['admin-checks'] });
    },
  });
}

export function useAddCheckNote(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      content,
      visibility,
      isTask,
      taskDueDate,
    }: {
      content: string;
      visibility: 'INTERNAL' | 'CUSTOMER';
      isTask?: boolean;
      taskDueDate?: string;
    }) => checkDiscountingAdminApi.addNote(id, content, visibility, isTask, taskDueDate),
    onSuccess: () => qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.notes(id) }),
  });
}

export function useMarkCheckTaskDone(requestId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (noteId: string) => checkDiscountingAdminApi.markTaskDone(requestId, noteId),
    onSuccess: () => qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.notes(requestId) }),
  });
}

export function useVerifyDocument(requestId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      docId,
      status,
      rejectionReason,
    }: {
      docId: string;
      status: 'VERIFIED' | 'REJECTED';
      rejectionReason?: string;
    }) => checkDiscountingAdminApi.verifyDocument(requestId, docId, status, rejectionReason),
    onSuccess: () => qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.documents(requestId) }),
  });
}

export function useSetCheckLimit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      maxLimit,
      currency,
      isBlocked,
      blockedReason,
    }: {
      userId: string;
      maxLimit: number;
      currency: string;
      isBlocked?: boolean;
      blockedReason?: string;
    }) => checkDiscountingAdminApi.setLimit(userId, maxLimit, currency, isBlocked, blockedReason),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.limits });
      qc.invalidateQueries({ queryKey: ['admin-check-limits'] });
      qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.userLimit(variables.userId) });
      qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.limitAudit(variables.userId) });
    },
  });
}
