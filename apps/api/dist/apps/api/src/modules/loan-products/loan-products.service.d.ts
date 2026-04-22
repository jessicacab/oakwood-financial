import { LoanProductsRepository } from './loan-products.repository';
import type { CreateLoanProduct, UpdateLoanProduct, CreateLoanProductTerm, UpdateLoanProductTerm } from '../../types/loan-products.types';
export declare class LoanProductsService {
    private readonly repo;
    constructor(repo?: LoanProductsRepository);
    /** Returns all products – used for admin listing */
    getAll(): Promise<({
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
    /** Returns all active products with their active terms – used for client dropdown/form */
    getOptions(): Promise<({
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
    getById(id: string): Promise<{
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
    }>;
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
    getTerms(productId: string): Promise<{
        id: string;
        productId: string;
        termMonths: number;
        interestRate: string;
        isActive: boolean;
        createdAt: Date;
    }[]>;
    addTerm(productId: string, data: CreateLoanProductTerm): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        productId: string;
        termMonths: number;
        interestRate: string;
    }>;
    updateTerm(productId: string, termId: string, data: UpdateLoanProductTerm): Promise<{
        id: string;
        productId: string;
        termMonths: number;
        interestRate: string;
        isActive: boolean;
        createdAt: Date;
    }>;
    removeTerm(productId: string, termId: string): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        productId: string;
        termMonths: number;
        interestRate: string;
    }>;
}
//# sourceMappingURL=loan-products.service.d.ts.map