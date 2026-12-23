import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db, schema } from '../../db/index.js';
import { roleEnum } from '../../db/schema.js';
import { asyncHandler, HttpError } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { requireRole } from '../../middleware/auth.js';

/** Team accounts and roles. Super Administrator only. */
export const usersRouter = Router();
usersRouter.use(requireRole('SUPER_ADMIN'));

const { users } = schema;
const publicFields = {
  id: users.id, name: users.name, email: users.email, roles: users.roles,
  active: users.active, lastLoginAt: users.lastLoginAt, createdAt: users.createdAt,
};
const roles = z.array(z.enum(roleEnum.enumValues)).min(1, 'Choose at least one role');

usersRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await db.select(publicFields).from(users).orderBy(asc(users.createdAt)));
  }),
);

usersRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().trim().min(2),
        email: z.string().trim().toLowerCase().email(),
        password: z.string().min(10, 'Use at least 10 characters'),
        roles,
      })
      .parse(req.body);
    const [user] = await db
      .insert(users)
      .values({ name: data.name, email: data.email, roles: data.roles, passwordHash: await bcrypt.hash(data.password, 12) })
      .returning(publicFields);
    await audit(req, 'create', 'User', user.id, { email: user.email, roles: user.roles });
    res.status(201).json(user);
  }),
);

usersRouter.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const data = z
      .object({
        name: z.string().trim().min(2).optional(),
        roles: roles.optional(),
        active: z.boolean().optional(),
        password: z.string().min(10, 'Use at least 10 characters').optional(),
      })
      .parse(req.body);
    if (id === req.user!.id && (data.active === false || (data.roles && !data.roles.includes('SUPER_ADMIN')))) {
      throw new HttpError(400, 'You cannot remove your own Super Administrator access.');
    }
    const [user] = await db
      .update(users)
      .set({
        ...(data.name ? { name: data.name } : {}),
        ...(data.roles ? { roles: data.roles } : {}),
        ...(data.active !== undefined ? { active: data.active } : {}),
        ...(data.password ? { passwordHash: await bcrypt.hash(data.password, 12) } : {}),
      })
      .where(eq(users.id, id))
      .returning(publicFields);
    if (!user) throw new HttpError(404, 'User not found.');
    await audit(req, 'update', 'User', user.id, { roles: data.roles, active: data.active, passwordReset: !!data.password });
    res.json(user);
  }),
);
