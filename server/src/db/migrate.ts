/**
 * Applies all SQL migrations in server/drizzle/ to the database.
 *   Development:  npm run db:migrate
 *   Production:   npm run db:migrate:prod   (after "npm run build")
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, pool } from './index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
// Works from src/db (tsx) and from dist/db (node): both are two levels below server/.
const migrationsFolder = path.resolve(here, '../../drizzle');

await migrate(db, { migrationsFolder });
console.log('✅ Database is up to date.');
await pool.end();
