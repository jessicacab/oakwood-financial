import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loanApplicationsApi } from '@/api';
import type {
  CreateLoanApplicationPayload,
  UpdateLoanApplicationPayload,
  UpdateLoanApplicationStatusPayload,
} from '@/types/loan-application.types';
import { SAMPLE_LOAN_APPLICATIONS } from '@/mocks/sample-data';

export const LOAN_APPLICATION_KEYS = {
  all: ['loan-applications'] as const,
  byId: (id: string) => ['loan-applications', id] as const,
  notes: (id: string) => ['loan-applications', id, 'notes'] as const,
  documents: (id: string) => ['loan-applications', id, 'documents'] as const,
};

export function useLoanApplications() {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.all,
    queryFn: async () => {
      try {
        const data = await loanApplicationsApi.getAll();
        return data.length ? data : SAMPLE_LOAN_APPLICATIONS;
      } catch {
        return SAMPLE_LOAN_APPLICATIONS;
      }
    },
  });
}

export function useLoanApplication(id: string) {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.byId(id),
    queryFn: () => loanApplicationsApi.getById(id),
    enabled: !!id,
  });
}

export function useApplicationNotes(applicationId: string) {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.notes(applicationId),
    queryFn: () => loanApplicationsApi.getNotes(applicationId),
    enabled: !!applicationId,
  });
}

export function useAddApplicationNote(applicationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ content, visibility }: { content: string; visibility: 'INTERNAL' | 'CUSTOMER' }) =>
      loanApplicationsApi.addNote(applicationId, content, visibility),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.notes(applicationId) }),
  });
}

export function useCreateLoanApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLoanApplicationPayload) =>
      loanApplicationsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.all }),
  });
}

export function useUpdateLoanApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLoanApplicationPayload) =>
      loanApplicationsApi.update(payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.all });
      qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.byId(vars.id) });
    },
  });
}

export function useUpdateLoanApplicationStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLoanApplicationStatusPayload) =>
      loanApplicationsApi.updateStatus(payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.all });
      qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.byId(vars.id) });
    },
  });
}

export function useApplicationDocuments(applicationId: string) {
  return useQuery({
    queryKey: LOAN_APPLICATION_KEYS.documents(applicationId),
    queryFn: () => loanApplicationsApi.getDocuments(applicationId),
    enabled: !!applicationId,
  });
}

export function useDeleteLoanApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => loanApplicationsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_APPLICATION_KEYS.all }),
  });
}
