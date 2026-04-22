import 'dotenv/config';
import path from 'path';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

async function run() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is missing');
  }

  const client = postgres(databaseUrl, { max: 1 });
  const db = drizzle(client);

  const migrationsFolder = path.join(__dirname, 'migrations');
  console.log(`Using migrations folder: ${migrationsFolder}`);

  await migrate(db, { migrationsFolder });

  await client.end();

  console.log('Migration finished successfully');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});