import { config } from 'dotenv';
import { existsSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const nodeEnv = process.env.NODE_ENV ?? 'development';

  // In production, prefer already-injected environment variables
  if (nodeEnv === 'production') {
    config();
    return;
  }

  // Development fallbacks
  const possibleEnvFiles = [
    resolve(process.cwd(), 'apps/api/.env'),
    resolve(process.cwd(), '.env'),
  ];

  for (const envPath of possibleEnvFiles) {
    if (existsSync(envPath)) {
      config({ path: envPath });
      console.log(`Loaded env from: ${envPath}`);
      return;
    }
  }

  // Final fallback: default dotenv behavior
  config();
  console.log('Loaded env using default dotenv behavior');
}

async function main() {
  loadEnv();

  console.log('🚀 Running seeders...\n');
  console.log(`NODE_ENV: ${process.env.NODE_ENV ?? 'development'}`);

  const { seedUsers } = await import('./users.seed.js');
  const { seedLoanProducts } = await import('./loan-products.seed.js');
  const { seedLoanApplications } = await import('./loan-applications.seed.js');
  const { backfillApplicationNumbers, backfillLoanNumbers } = await import('./backfill-numbers.seed.js');

  await seedUsers();
  await seedLoanProducts();
  await seedLoanApplications();

  console.log('\n🔢 Backfilling reference numbers...');
  await backfillApplicationNumbers();
  await backfillLoanNumbers();

  console.log('\n✅ All seeders completed.');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seeder failed:', err);
  process.exit(1);
});