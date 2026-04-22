import { useQuery, useQueries } from '@tanstack/react-query';
import { myLoansApi } from '@/api';
import type { MyLoan } from '@/api/my-loans.api';

export const MY_LOAN_KEYS = {
  all: ['my-loans'] as const,
  byId: (id: string) => ['my-loans', id] as const,
  schedule: (loanId: string) => ['my-loans', loanId, 'schedule'] as const,
};

export function useMyLoans() {
  return useQuery({
    queryKey: MY_LOAN_KEYS.all,
    queryFn: () => myLoansApi.getMy(),
  });
}

export function useMyLoan(id: string) {
  return useQuery({
    queryKey: MY_LOAN_KEYS.byId(id),
    queryFn: () => myLoansApi.getById(id),
    enabled: !!id,
  });
}

export function useLoanSchedule(loanId: string) {
  return useQuery({
    queryKey: MY_LOAN_KEYS.schedule(loanId),
    queryFn: () => myLoansApi.getSchedule(loanId),
    enabled: !!loanId,
  });
}

export function useAllInstallments(loans: MyLoan[]) {
  const results = useQueries({
    queries: loans.map((loan) => ({
      queryKey: MY_LOAN_KEYS.schedule(loan.id),
      queryFn: () => myLoansApi.getSchedule(loan.id),
      enabled: loans.length > 0,
    })),
  });

  const isLoading = results.some((r) => r.isLoading);
  const data = results.flatMap((r, i) =>
    (r.data ?? []).map((inst) => ({ ...inst, loanNumber: loans[i]?.loanNumber ?? loans[i]?.id.slice(0, 8).toUpperCase() }))
  );

  return { data, isLoading };
}
