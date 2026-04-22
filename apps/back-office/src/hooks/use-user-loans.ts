import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userLoansApi } from '@/api/user-loans.api';
import type { UpdateUserLoanStatusPayload } from '@/types/user-loan.types';

export const USER_LOAN_KEYS = {
  all: ['user-loans'] as const,
  byId: (id: string) => ['user-loans', id] as const,
  installments: (loanId: string) => ['user-loans', loanId, 'installments'] as const,
};

export function useUserLoans() {
  return useQuery({
    queryKey: USER_LOAN_KEYS.all,
    queryFn: () => userLoansApi.getAll(),
  });
}

export function useUserLoan(id: string) {
  return useQuery({
    queryKey: USER_LOAN_KEYS.byId(id),
    queryFn: () => userLoansApi.getById(id),
    enabled: !!id,
  });
}

export function useLoanInstallments(loanId: string) {
  return useQuery({
    queryKey: USER_LOAN_KEYS.installments(loanId),
    queryFn: () => userLoansApi.getInstallments(loanId),
    enabled: !!loanId,
  });
}

export function useUpdateUserLoanStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateUserLoanStatusPayload) => userLoansApi.updateStatus(payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: USER_LOAN_KEYS.all });
      qc.invalidateQueries({ queryKey: USER_LOAN_KEYS.byId(vars.id) });
    },
  });
}
