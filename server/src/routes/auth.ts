import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { asyncHandler, HttpError } from '../lib/http.js';
import { audit } from '../lib/audit.js';
import { AUTH_COOKIE, cookieOptions, requireAuth, signSession } from '../middleware/auth.js';

export const authRouter = Router();
const { users } = schema;

// 10 sign-in attempts per 15 minutes per IP address.
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

// 5 password-change attempts per 15 minutes — requires a valid session but still limits bcrypt work.
const changePasswordLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });

authRouter.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = z
      .object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) })
      .parse(req.body);
    const [user] = await db.select().from(users).where(eq(users.email, email));
    // Same message whether the email or the password is wrong.
    if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new HttpError(401, 'Email or password is incorrect.');
    }
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
    req.user = { id: user.id, name: user.name, email: user.email, roles: user.roles };
    await audit(req, 'login', 'User', user.id);
    res.cookie(AUTH_COOKIE, signSession(user.id), cookieOptions);
    res.json(req.user);
  }),
);

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions, maxAge: undefined });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

authRouter.post(
  '/change-password',
  requireAuth,
  changePasswordLimiter,
  asyncHandler(async (req, res) => {
    const { current, next } = z
      .object({ current: z.string().min(1), next: z.string().min(10, 'Use at least 10 characters') })
      .parse(req.body);
    const [user] = await db.select().from(users).where(eq(users.id, req.user!.id));
    if (!user || !(await bcrypt.compare(current, user.passwordHash))) throw new HttpError(400, 'Current password is incorrect.');
    await db.update(users).set({ passwordHash: await bcrypt.hash(next, 12) }).where(eq(users.id, user.id));
    await audit(req, 'change-password', 'User', user.id);
    res.json({ ok: true });
  }),
);
