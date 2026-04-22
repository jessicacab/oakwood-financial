import { apiClient } from './axios.client';

export type LoanStatus =
  | 'PENDING_DISBURSE'
  | 'DISBURSED'
  | 'ACTIVE'
  | 'DELINQUENT'
  | 'CLOSED'
  | 'DEFAULTED';

export type InstallmentStatus =
  | 'UPCOMING'
  | 'DUE'
  | 'PARTIAL'
  | 'PAID'
  | 'LATE'
  | 'WAIVED';

export interface Installment {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  principalDue: string;
  interestDue: string;
  feesDue: string;
  totalDue: string;
  principalPaid: string;
  interestPaid: string;
  feesPaid: string;
  totalPaid: string;
  paidAt?: string | null;
  status: InstallmentStatus;
}

export interface MyLoan {
  id: string;
  loanNumber?: string | null;
  userId: string;
  applicationId: string;
  fixedMonthlyPayment: string;
  applicationNumber?: string | null;
  productId: string;
  productName?: string | null;
  principalAmount: string;
  currency: string;
  termMonths: number;
  interestRate: string;
  apr?: string | null;
  originationFee: string;
  outstandingPrincipal: string;
  outstandingInterest: string;
  outstandingFees: string;
  status: LoanStatus;
  startDate?: string | null;
  disbursedAt?: string | null;
  closedAt?: string | null;
  nextDueDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const myLoansApi = {
  getMy: async (): Promise<MyLoan[]> => {
    const { data } = await apiClient.get<{ data: MyLoan[] }>('/my-loans');
    return data.data;
  },

  getById: async (id: string): Promise<MyLoan> => {
    const { data } = await apiClient.get<{ data: MyLoan }>(`/my-loans/${id}`);
    return data.data;
  },

  getSchedule: async (loanId: string): Promise<Installment[]> => {
    const { data } = await apiClient.get<{ data: Installment[] }>(`/schedule/${loanId}`);
    return data.data; // maps to /api/client/installments/my/loan/:loanId via moderator
  },
};
