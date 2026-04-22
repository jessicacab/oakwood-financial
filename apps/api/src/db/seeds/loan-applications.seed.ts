import { eq, and } from 'drizzle-orm';
import { db } from '../index';
import { loanApplications } from '../schema/loan-applications.schema';
import { loanProducts, loanProductTerms } from '../schema/loan-products.schema';
import { user } from '../schema/auth.schema';

type ApplicationSeed = {
  applicationNumber: string;
  borrowerEmail: string;
  productName: string;
  termMonths: number;
  requestedAmount: string;
  declaredIncome: string;
  declaredExpenses: string;
  purpose: string;
  status: 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
};

const applications: ApplicationSeed[] = [
  {
    applicationNumber: 'APP-2026-0001',
    borrowerEmail: 'borrower@loanapp.com',
    productName: 'Personal Loan – Small',
    termMonths: 12,
    requestedAmount: '3000.00',
    declaredIncome: '5000.00',
    declaredExpenses: '1500.00',
    purpose: 'Home renovation',
    status: 'APPROVED',
  },
  {
    applicationNumber: 'APP-2026-0002',
    borrowerEmail: 'borrower@loanapp.com',
    productName: 'Personal Loan – Medium',
    termMonths: 24,
    requestedAmount: '15000.00',
    declaredIncome: '5000.00',
    declaredExpenses: '1500.00',
    purpose: 'Debt consolidation',
    status: 'IN_REVIEW',
  },
  {
    applicationNumber: 'APP-2026-0003',
    borrowerEmail: 'borrower@loanapp.com',
    productName: 'Emergency Loan',
    termMonths: 3,
    requestedAmount: '1000.00',
    declaredIncome: '5000.00',
    declaredExpenses: '1500.00',
    purpose: 'Medical expenses',
    status: 'SUBMITTED',
  },
];

export async function seedLoanApplications() {
  console.log('📋 Seeding loan applications...');

  for (const seed of applications) {
    // Look up borrower
    const [borrower] = await db
      .select()
      .from(user)
      .where(eq(user.email, seed.borrowerEmail))
      .limit(1);

    if (!borrower) {
      console.log(`   ⚠ Skipped ${seed.applicationNumber}: user ${seed.borrowerEmail} not found`);
      continue;
    }

    // Look up product
    const [product] = await db
      .select()
      .from(loanProducts)
      .where(eq(loanProducts.name, seed.productName))
      .limit(1);

    if (!product) {
      console.log(`   ⚠ Skipped ${seed.applicationNumber}: product "${seed.productName}" not found`);
      continue;
    }

    // Look up term
    const [term] = await db
      .select()
      .from(loanProductTerms)
      .where(and(eq(loanProductTerms.productId, product.id), eq(loanProductTerms.termMonths, seed.termMonths)))
      .limit(1);

    if (!term) {
      console.log(`   ⚠ Skipped ${seed.applicationNumber}: term ${seed.termMonths}mo not found for "${seed.productName}"`);
      continue;
    }

    const existing = await db
      .select()
      .from(loanApplications)
      .where(eq(loanApplications.applicationNumber, seed.applicationNumber))
      .limit(1);

    const record = {
      userId: borrower.id,
      productId: product.id,
      termId: term.id,
      requestedAmount: seed.requestedAmount,
      declaredIncome: seed.declaredIncome,
      declaredExpenses: seed.declaredExpenses,
      purpose: seed.purpose,
      status: seed.status,
      submittedAt: new Date(),
      decidedAt: seed.status === 'APPROVED' || seed.status === 'REJECTED' ? new Date() : null,
    };

    if (existing.length > 0) {
      await db
        .update(loanApplications)
        .set(record)
        .where(eq(loanApplications.id, existing[0].id));
      console.log(`   ✔ Updated: ${seed.applicationNumber}`);
    } else {
      await db
        .insert(loanApplications)
        .values({ ...record, applicationNumber: seed.applicationNumber });
      console.log(`   ✔ Created: ${seed.applicationNumber}`);
    }
  }

  console.log(`✅ Seeded ${applications.length} loan applications.`);
}
