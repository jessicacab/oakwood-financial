import { eq, asc, isNull } from 'drizzle-orm';
import { db } from '../index';
import { loanApplications } from '../schema/loan-applications.schema';
import { userLoans } from '../schema/user-loans.schema';

export async function backfillApplicationNumbers() {
  const rows = await db
    .select({ id: loanApplications.id, createdAt: loanApplications.createdAt })
    .from(loanApplications)
    .where(isNull(loanApplications.applicationNumber))
    .orderBy(asc(loanApplications.createdAt));

  if (rows.length === 0) {
    console.log('  No loan applications to backfill.');
    return;
  }

  // Group by year to keep counters per-year
  const byYear = new Map<number, typeof rows>();
  for (const row of rows) {
    const year = row.createdAt.getFullYear();
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year)!.push(row);
  }

  let updated = 0;
  for (const [year, yearRows] of byYear) {
    for (let i = 0; i < yearRows.length; i++) {
      const applicationNumber = `APP-${year}-${String(i + 1).padStart(4, '0')}`;
      await db
        .update(loanApplications)
        .set({ applicationNumber })
        .where(eq(loanApplications.id, yearRows[i].id));
      updated++;
    }
  }

  console.log(`  ✓ Backfilled ${updated} application number(s).`);
}

export async function backfillLoanNumbers() {
  const rows = await db
    .select({ id: userLoans.id, createdAt: userLoans.createdAt })
    .from(userLoans)
    .where(isNull(userLoans.loanNumber))
    .orderBy(asc(userLoans.createdAt));

  if (rows.length === 0) {
    console.log('  No user loans to backfill.');
    return;
  }

  const byYear = new Map<number, typeof rows>();
  for (const row of rows) {
    const year = row.createdAt.getFullYear();
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year)!.push(row);
  }

  let updated = 0;
  for (const [year, yearRows] of byYear) {
    for (let i = 0; i < yearRows.length; i++) {
      const loanNumber = `LOAN-${year}-${String(i + 1).padStart(4, '0')}`;
      await db
        .update(userLoans)
        .set({ loanNumber })
        .where(eq(userLoans.id, yearRows[i].id));
      updated++;
    }
  }

  console.log(`  ✓ Backfilled ${updated} loan number(s).`);
}
