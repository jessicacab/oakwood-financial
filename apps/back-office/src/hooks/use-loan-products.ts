import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loanProductsApi } from '@/api';
import type {
  CreateLoanProductPayload,
  UpdateLoanProductPayload,
  CreateLoanProductTermPayload,
  UpdateLoanProductTermPayload,
} from '@/types/loan-product.types';

export const LOAN_PRODUCT_KEYS = {
  all: ['loan-products'] as const,
  byId: (id: string) => ['loan-products', id] as const,
  terms: (id: string) => ['loan-products', id, 'terms'] as const,
};

export function useLoanProducts() {
  return useQuery({
    queryKey: LOAN_PRODUCT_KEYS.all,
    queryFn: () => loanProductsApi.getAll(),
  });
}

export function useLoanProduct(id: string) {
  return useQuery({
    queryKey: LOAN_PRODUCT_KEYS.byId(id),
    queryFn: () => loanProductsApi.getById(id),
    enabled: !!id,
  });
}

export function useLoanProductTerms(productId: string) {
  return useQuery({
    queryKey: LOAN_PRODUCT_KEYS.terms(productId),
    queryFn: () => loanProductsApi.getTerms(productId),
    enabled: !!productId,
  });
}

export function useCreateLoanProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLoanProductPayload) => loanProductsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.all }),
  });
}

export function useUpdateLoanProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLoanProductPayload) => loanProductsApi.update(payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.all });
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.byId(vars.id) });
    },
  });
}

export function useDeleteLoanProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => loanProductsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.all }),
  });
}

export function useAddLoanProductTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, ...payload }: CreateLoanProductTermPayload & { productId: string }) =>
      loanProductsApi.addTerm(productId, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.all });
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.byId(vars.productId) });
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.terms(vars.productId) });
    },
  });
}

export function useUpdateLoanProductTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, ...payload }: UpdateLoanProductTermPayload & { productId: string }) =>
      loanProductsApi.updateTerm(productId, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.terms(vars.productId) });
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.byId(vars.productId) });
    },
  });
}

export function useDeleteLoanProductTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, termId }: { productId: string; termId: string }) =>
      loanProductsApi.deleteTerm(productId, termId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.terms(vars.productId) });
      qc.invalidateQueries({ queryKey: LOAN_PRODUCT_KEYS.byId(vars.productId) });
    },
  });
}

