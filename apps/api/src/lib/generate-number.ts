import { sql } from 'drizzle-orm';
import { db } from '../db';
import { loanApplications } from '../db/schema/loan-applications.schema';
import { userLoans } from '../db/schema/user-loans.schema';
import { checkDiscountingRequests } from '../db/schema/check-discounting.schema';

export async function generateApplicationNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(loanApplications)
    .where(sql`extract(year from ${loanApplications.createdAt}) = ${year}`);
  const count = row?.count ?? 0;
  return `APP-${year}-${String(count + 1).padStart(4, '0')}`;
}

export async function generateLoanNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(userLoans)
    .where(sql`extract(year from ${userLoans.createdAt}) = ${year}`);
  const count = row?.count ?? 0;
  return `LOAN-${year}-${String(count + 1).padStart(4, '0')}`;
}

export async function generateCheckRequestNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(checkDiscountingRequests)
    .where(sql`extract(year from ${checkDiscountingRequests.createdAt}) = ${year}`);
  const count = row?.count ?? 0;
  return `CHK-${year}-${String(count + 1).padStart(5, '0')}`;
}
