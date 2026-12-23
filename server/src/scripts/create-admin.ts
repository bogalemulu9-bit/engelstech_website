/**
 * Creates (or resets) the Super Administrator from ADMIN_EMAIL / ADMIN_PASSWORD in server/.env.
 *   npm run create-admin -w server
 */
import bcrypt from 'bcryptjs';
import { env, has } from '../config/env.js';
import { db, pool, schema } from '../db/index.js';

if (!has(env.ADMIN_EMAIL) || !has(env.ADMIN_PASSWORD) || env.ADMIN_PASSWORD!.length < 10) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in server/.env first.');
  process.exit(1);
}

const email = env.ADMIN_EMAIL!.toLowerCase();
const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD!, 12);
await db
  .insert(schema.users)
  .values({ email, name: env.ADMIN_NAME || 'Super Administrator', passwordHash, roles: ['SUPER_ADMIN'] })
  .onConflictDoUpdate({ target: schema.users.email, set: { passwordHash, active: true, roles: ['SUPER_ADMIN'] } });
console.log(`✅ Super Administrator ready: ${email}`);
console.log('   Sign in at /admin and change this password after the first login.');
await pool.end();
