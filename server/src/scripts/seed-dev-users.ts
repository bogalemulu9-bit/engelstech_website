/**
 * DEV ONLY — creates one test account per role for local login testing.
 *   npm run seed-dev-users -w server
 *
 * All accounts use password: password@123
 * Delete these accounts before going to production.
 */
import bcrypt from 'bcryptjs';
import { db, pool, schema } from '../db/index.js';
import type { Role } from '../db/schema.js';

const DEV_PASSWORD = 'password@123';
const hash = await bcrypt.hash(DEV_PASSWORD, 12);

const devUsers: { name: string; email: string; roles: Role[] }[] = [
  { name: 'Super Admin (Dev)',        email: 'superadmin@dev.local',    roles: ['SUPER_ADMIN']          },
  { name: 'General Manager (Dev)',    email: 'manager@dev.local',       roles: ['GENERAL_MANAGER']      },
  { name: 'Product Manager (Dev)',    email: 'product@dev.local',       roles: ['PRODUCT_MANAGER']      },
  { name: 'Content Editor (Dev)',     email: 'editor@dev.local',        roles: ['CONTENT_EDITOR']       },
  { name: 'Social Media (Dev)',       email: 'social@dev.local',        roles: ['SOCIAL_MEDIA_MANAGER'] },
  { name: 'Sales Manager (Dev)',      email: 'sales@dev.local',         roles: ['SALES_MANAGER']        },
  { name: 'Support Manager (Dev)',    email: 'supportmgr@dev.local',    roles: ['SUPPORT_MANAGER']      },
  { name: 'Support Agent (Dev)',      email: 'agent@dev.local',         roles: ['SUPPORT_AGENT']        },
  { name: 'Technical Team (Dev)',     email: 'tech@dev.local',          roles: ['TECHNICAL_TEAM']       },
];

for (const user of devUsers) {
  await db
    .insert(schema.users)
    .values({ ...user, passwordHash: hash })
    .onConflictDoUpdate({
      target: schema.users.email,
      set: { passwordHash: hash, active: true, roles: user.roles },
    });
  console.log(`✅ ${user.name} → ${user.email}`);
}

console.log('\n🔑 Password for all accounts: password@123');
console.log('⚠️  Delete these accounts before deploying to production.\n');
await pool.end();
