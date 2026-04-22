import { useQuery } from '@tanstack/react-query';
import { loanProductsApi } from '@/api';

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
