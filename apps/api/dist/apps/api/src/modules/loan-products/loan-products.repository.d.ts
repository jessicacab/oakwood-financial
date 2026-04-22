import type { CreateLoanProduct, UpdateLoanProduct, CreateLoanProductTerm, UpdateLoanProductTerm } from '../../types/loan-products.types';
export declare class LoanProductsRepository {
    findAll(): Promise<({
        id: string;
        name: string;
        currency: string;
        minAmount: string;
        maxAmount: string;
        originationFee: string;
        lateFeeFixed: string;
        lateFeeDailyRate: string;
        gracePeriodDays: number;
        isActive: boolean;
        createdAt: Date;
    } & {
        terms: {
            id: string;
            productId: string;
            termMonths: number;
            interestRate: string;
            isActive: boolean;
            createdAt: Date;
        }[];
    })[]>;
    findAllActive(): Promise<({
        id: string;
        name: string;
        currency: string;
        minAmount: string;
        maxAmount: string;
        originationFee: string;
        lateFeeFixed: string;
        lateFeeDailyRate: string;
        gracePeriodDays: number;
        isActive: boolean;
        createdAt: Date;
    } & {
        terms: {
            id: string;
            productId: string;
            termMonths: number;
            interestRate: string;
            isActive: boolean;
            createdAt: Date;
        }[];
    })[]>;
    findById(id: string): Promise<{
        terms: {
            id: string;
            productId: string;
            termMonths: number;
            interestRate: string;
            isActive: boolean;
            createdAt: Date;
        }[];
        id: string;
        name: string;
        currency: string;
        minAmount: string;
        maxAmount: string;
        originationFee: string;
        lateFeeFixed: string;
        lateFeeDailyRate: string;
        gracePeriodDays: number;
        isActive: boolean;
        createdAt: Date;
    } | null>;
    create(data: CreateLoanProduct): Promise<{
        terms: never[];
        id: string;
        name: string;
        createdAt: Date;
        currency: string;
        minAmount: string;
        maxAmount: string;
        originationFee: string;
        lateFeeFixed: string;
        lateFeeDailyRate: string;
        gracePeriodDays: number;
        isActive: boolean;
    }>;
    update(id: string, data: UpdateLoanProduct): Promise<{
        terms: {
            id: string;
            productId: string;
            termMonths: number;
            interestRate: string;
            isActive: boolean;
            createdAt: Date;
        }[];
        id: string;
        name: string;
        currency: string;
        minAmount: string;
        maxAmount: string;
        originationFee: string;
        lateFeeFixed: string;
        lateFeeDailyRate: string;
        gracePeriodDays: number;
        isActive: boolean;
        createdAt: Date;
    } | null>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        currency: string;
        minAmount: string;
        maxAmount: string;
        originationFee: string;
        lateFeeFixed: string;
        lateFeeDailyRate: string;
        gracePeriodDays: number;
        isActive: boolean;
    }>;
    findTermsByProductId(productId: string): Promise<{
        id: string;
        productId: string;
        termMonths: number;
        interestRate: string;
        isActive: boolean;
        createdAt: Date;
    }[]>;
    findTermById(termId: string): Promise<{
        id: string;
        productId: string;
        termMonths: number;
        interestRate: string;
        isActive: boolean;
        createdAt: Date;
    }>;
    createTerm(productId: string, data: CreateLoanProductTerm): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        productId: string;
        termMonths: number;
        interestRate: string;
    }>;
    updateTerm(termId: string, data: UpdateLoanProductTerm): Promise<{
        id: string;
        productId: string;
        termMonths: number;
        interestRate: string;
        isActive: boolean;
        createdAt: Date;
    }>;
    deleteTerm(termId: string): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        productId: string;
        termMonths: number;
        interestRate: string;
    }>;
}
//# sourceMappingURL=loan-products.repository.d.ts.map