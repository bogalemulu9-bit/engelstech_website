import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { requireAuth, requireRole, hasRole, signSession } from '../middleware/auth.js';
import { HttpError } from '../lib/http.js';

// ── Helpers ──────────────────────────────────────────────────

function makeReq(overrides: Partial<Request> = {}): Partial<Request> {
  return { cookies: {}, user: undefined, ...overrides };
}

function makeRes(): Partial<Response> {
  return { json: vi.fn(), status: vi.fn().mockReturnThis() };
}

// ── signSession ───────────────────────────────────────────────

describe('signSession', () => {
  it('returns a non-empty string', () => {
    // Needs JWT_SECRET in env — set a minimal value for tests.
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.DATABASE_URL = 'postgres://test:test@localhost/test';
    const token = signSession('user-123');
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(20);
  });
});

// ── requireRole ───────────────────────────────────────────────

describe('requireRole', () => {
  it('calls next() when the user has a matching role', () => {
    const req = makeReq({ user: { id: '1', name: 'Alice', email: 'a@b.com', roles: ['CONTENT_EDITOR'] } }) as Request;
    const res = makeRes() as Response;
    const next = vi.fn() as NextFunction;

    requireRole('CONTENT_EDITOR')(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith(); // no error argument
  });

  it('calls next(HttpError 403) when the user lacks the role', () => {
    const req = makeReq({ user: { id: '1', name: 'Alice', email: 'a@b.com', roles: ['SUPPORT_AGENT'] } }) as Request;
    const res = makeRes() as Response;
    const next = vi.fn() as NextFunction;

    requireRole('CONTENT_EDITOR')(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    const arg = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg).toBeInstanceOf(HttpError);
    expect(arg.status).toBe(403);
  });

  it('always passes for SUPER_ADMIN regardless of required role', () => {
    const req = makeReq({ user: { id: '1', name: 'Root', email: 'r@b.com', roles: ['SUPER_ADMIN'] } }) as Request;
    const res = makeRes() as Response;
    const next = vi.fn() as NextFunction;

    requireRole('CONTENT_EDITOR')(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });

  it('calls next(HttpError 403) when user is undefined', () => {
    const req = makeReq() as Request;
    const res = makeRes() as Response;
    const next = vi.fn() as NextFunction;

    requireRole('GENERAL_MANAGER')(req, res, next);

    const arg = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg).toBeInstanceOf(HttpError);
    expect(arg.status).toBe(403);
  });
});

// ── hasRole ───────────────────────────────────────────────────

describe('hasRole', () => {
  it('returns true when the user has one of the given roles', () => {
    const req = makeReq({ user: { id: '1', name: 'Bob', email: 'b@b.com', roles: ['SALES_MANAGER'] } }) as Request;
    expect(hasRole(req, 'SALES_MANAGER', 'SUPPORT_MANAGER')).toBe(true);
  });

  it('returns false when the user has none of the given roles', () => {
    const req = makeReq({ user: { id: '1', name: 'Bob', email: 'b@b.com', roles: ['SUPPORT_AGENT'] } }) as Request;
    expect(hasRole(req, 'SALES_MANAGER', 'CONTENT_EDITOR')).toBe(false);
  });

  it('returns true for SUPER_ADMIN regardless of queried roles', () => {
    const req = makeReq({ user: { id: '1', name: 'Root', email: 'r@b.com', roles: ['SUPER_ADMIN'] } }) as Request;
    expect(hasRole(req, 'CONTENT_EDITOR')).toBe(true);
  });

  it('returns false when user is undefined', () => {
    const req = makeReq() as Request;
    expect(hasRole(req, 'CONTENT_EDITOR')).toBe(false);
  });
});
