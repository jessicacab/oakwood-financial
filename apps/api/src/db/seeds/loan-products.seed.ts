import { eq, and } from 'drizzle-orm';
import { db } from '../index';
import { loanProducts, loanProductTerms, type NewLoanProduct, type NewLoanProductTerm } from '../schema/loan-products.schema';

type ProductSeed = NewLoanProduct & { terms: Omit<NewLoanProductTerm, 'id' | 'productId' | 'createdAt'>[] };

const products: ProductSeed[] = [
  {
    name: 'Personal Loan – Small',
    currency: 'USD',
    minAmount: '500',
    maxAmount: '5000',
    originationFee: '0.0200',   // 2%
    lateFeeFixed: '10.00',
    lateFeeDailyRate: '0.0010', // 0.1% per day
    gracePeriodDays: 3,
    isActive: true,
    terms: [
      { termMonths: 3,  interestRate: '0.4200', isActive: true }, // 42% / year
      { termMonths: 6,  interestRate: '0.3600', isActive: true }, // 36% / year
      { termMonths: 12, interestRate: '0.3000', isActive: true }, // 30% / year
    ],
  },
  {
    name: 'Personal Loan – Medium',
    currency: 'USD',
    minAmount: '5001',
    maxAmount: '25000',
    originationFee: '0.0150',   // 1.5%
    lateFeeFixed: '25.00',
    lateFeeDailyRate: '0.0008',
    gracePeriodDays: 5,
    isActive: true,
    terms: [
      { termMonths: 6,  interestRate: '0.3360', isActive: true }, // 33.6% / year
      { termMonths: 12, interestRate: '0.3000', isActive: true }, // 30% / year
      { termMonths: 18, interestRate: '0.2640', isActive: true }, // 26.4% / year
      { termMonths: 24, interestRate: '0.2400', isActive: true }, // 24% / year
    ],
  },
  {
    name: 'Business Loan',
    currency: 'USD',
    minAmount: '10000',
    maxAmount: '100000',
    originationFee: '0.0100',   // 1%
    lateFeeFixed: '50.00',
    lateFeeDailyRate: '0.0005',
    gracePeriodDays: 7,
    isActive: true,
    terms: [
      { termMonths: 12, interestRate: '0.2640', isActive: true }, // 26.4% / year
      { termMonths: 24, interestRate: '0.2400', isActive: true }, // 24% / year
      { termMonths: 36, interestRate: '0.2160', isActive: true }, // 21.6% / year
      { termMonths: 48, interestRate: '0.1920', isActive: true }, // 19.2% / year
    ],
  },
  {
    name: 'Emergency Loan',
    currency: 'USD',
    minAmount: '100',
    maxAmount: '2000',
    originationFee: '0.0300',   // 3%
    lateFeeFixed: '15.00',
    lateFeeDailyRate: '0.0015',
    gracePeriodDays: 1,
    isActive: true,
    terms: [
      { termMonths: 1, interestRate: '0.6000', isActive: true }, // 60% / year
      { termMonths: 2, interestRate: '0.5760', isActive: true }, // 57.6% / year
      { termMonths: 3, interestRate: '0.5400', isActive: true }, // 54% / year
    ],
  },
];

export async function seedLoanProducts() {
  console.log('🌱 Seeding loan products...');

  for (const { terms, ...productData } of products) {
    const existing = await db
      .select()
      .from(loanProducts)
      .where(eq(loanProducts.name, productData.name))
      .limit(1);

    let productId: string;

    if (existing.length > 0) {
      productId = existing[0].id;
      await db
        .update(loanProducts)
        .set(productData)
        .where(eq(loanProducts.id, productId));
    } else {
      const [inserted] = await db
        .insert(loanProducts)
        .values(productData)
        .returning();
      productId = inserted.id;
    }

    for (const term of terms) {
      const existingTerm = await db
        .select()
        .from(loanProductTerms)
        .where(and(eq(loanProductTerms.productId, productId), eq(loanProductTerms.termMonths, term.termMonths)))
        .limit(1);

      if (existingTerm.length > 0) {
        await db
          .update(loanProductTerms)
          .set(term)
          .where(eq(loanProductTerms.id, existingTerm[0].id));
      } else {
        await db
          .insert(loanProductTerms)
          .values({ ...term, productId });
      }
    }
  }

  console.log(`✅ Seeded ${products.length} loan products with their terms.`);
}
