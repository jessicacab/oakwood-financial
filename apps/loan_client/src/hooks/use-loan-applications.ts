import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loanApplicationsApi } from '@/api';
import type { CreateLoanApplicationPayload } from '@/api';

export const LOAN_APPLICATION_KEYS = {
  my: ['my-applications'] as const,
  byId: (id: string) => ['my-applications', id] as const,
  notes: (id: string) => ['my-applications', id, 'notes'] as const,
  documents: (id: string) => ['my-applications', id, 'documents'] as const,
};

export function useMyLoanApplications() {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.my,
    queryFn: () => loanApplicationsApi.getMy(),
  });
}

export function useMyLoanApplication(id: string) {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.byId(id),
    queryFn: () => loanApplicationsApi.getById(id),
    enabled: !!id,
  });
}

export function useApplicationNotes(id: string) {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.notes(id),
    queryFn: () => loanApplicationsApi.getNotes(id),
    enabled: !!id,
  });
}

export function useCreateLoanApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLoanApplicationPayload) =>
      loanApplicationsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.my }),
  });
}

export function useApplicationDocuments(id: string) {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.documents(id),
    queryFn: () => loanApplicationsApi.getDocuments(id),
    enabled: !!id,
  });
}

export function useUploadApplicationDocument(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, documentType }: { file: File; documentType: string }) =>
      loanApplicationsApi.uploadDocument(id, file, documentType),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.documents(id) }),
  });
}

export function useCancelLoanApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => loanApplicationsApi.cancel(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.my });
      qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.byId(id) });
    },
  });
}
