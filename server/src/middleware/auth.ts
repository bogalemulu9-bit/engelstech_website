import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { env } from '../config/env.js';
import { db, schema } from '../db/index.js';
import type { Role } from '../db/schema.js';
import { HttpError } from '../lib/http.js';

export const AUTH_COOKIE = 'et_session';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles: Role[];
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signSession(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '8h' });
}

export const cookieOptions = {
  httpOnly: true,
  // HTTPS-only cookie whenever the site runs on https (always true on Hostinger with SSL).
  secure: env.CLIENT_URL.startsWith('https://'),
  sameSite: 'strict' as const,
  maxAge: 8 * 60 * 60 * 1000,
  path: '/',
};

/** Requires a valid session. Loads the user fresh, so deactivated users lose access at once. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[AUTH_COOKIE];
    if (!token) throw new HttpError(401, 'Please sign in.');
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, payload.sub));
    if (!user || !user.active) throw new HttpError(401, 'Please sign in.');
    req.user = { id: user.id, name: user.name, email: user.email, roles: user.roles };
    next();
  } catch (err) {
    next(err instanceof HttpError ? err : new HttpError(401, 'Your session has ended. Please sign in again.'));
  }
}

/** Allows the request only if the user has at least one of the given roles. Super Admin always passes. */
export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const userRoles = req.user?.roles ?? [];
    if (userRoles.includes('SUPER_ADMIN') || userRoles.some((r) => roles.includes(r))) return next();
    next(new HttpError(403, 'You do not have permission to do this.'));
  };

export const hasRole = (req: Request, ...roles: Role[]) => {
  const userRoles = req.user?.roles ?? [];
  return userRoles.includes('SUPER_ADMIN') || userRoles.some((r) => roles.includes(r));
};
