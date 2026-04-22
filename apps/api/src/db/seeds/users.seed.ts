import { auth } from '../../lib/auth';
import { db } from '../index';
import { checkDiscountingLimits } from '../schema/check-discounting.schema';
import { user as userTable } from '../schema/auth.schema';
import { eq } from 'drizzle-orm';

const DEFAULT_CHECK_LIMIT = '10000.00';

const USERS = [
  {
    email: 'admin@loanapp.com',
    password: 'Admin1234!',
    name: 'Admin User',
    firstName: 'Admin',
    lastName: 'User',
    idNumber: 'ADMIN-001',
    phoneNumber: '+10000000001',
  },
  {
    email: 'borrower@loanapp.com',
    password: 'Borrower1234!',
    name: 'John Borrower',
    firstName: 'John',
    lastName: 'Borrower',
    idNumber: 'BORROW-001',
    phoneNumber: '+10000000002',
  },
];

export async function seedUsers() {
  console.log('👤 Seeding users...');

  for (const u of USERS) {
    try {
      await auth.api.signUpEmail({
        body: {
          email: u.email,
          password: u.password,
          name: u.name,
          firstName: u.firstName,
          lastName: u.lastName,
          idNumber: u.idNumber,
          phoneNumber: u.phoneNumber,
        },
      });
      console.log(`   ✔ Created: ${u.email}`);
    } catch (err: unknown) {
      // Skip if user already exists (unique constraint violation)
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('already exists') || msg.includes('unique') || msg.includes('duplicate')) {
        console.log(`   ⚠ Skipped (already exists): ${u.email}`);
      } else {
        throw err;
      }
    }
  }

  // Ensure every non-admin user has a default check discounting limit.
  // This handles users that were seeded before the auto-provision hook was added.
  console.log('   📋 Upserting default check discounting limits...');
  const clientEmails = USERS.filter((u) => !u.email.startsWith('admin')).map((u) => u.email);
  for (const email of clientEmails) {
    const [found] = await db.select({ id: userTable.id }).from(userTable).where(eq(userTable.email, email)).limit(1);
    if (!found) continue;
    await db
      .insert(checkDiscountingLimits)
      .values({ userId: found.id, maxLimit: DEFAULT_CHECK_LIMIT, currency: 'ILS' })
      .onConflictDoNothing();
    console.log(`   ✔ Limit ensured for: ${email}`);
  }
}
