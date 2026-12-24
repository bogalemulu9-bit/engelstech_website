import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { requestId } from '../middleware/requestId.js';

function makeCtx() {
  const req = {} as Request;
  const headers: Record<string, string> = {};
  const res = {
    setHeader: (k: string, v: string) => { headers[k] = v; },
  } as unknown as Response;
  const next = vi.fn() as NextFunction;
  return { req, res, headers, next };
}

describe('requestId middleware', () => {
  it('stamps req.id with a UUID', () => {
    const { req, res, next } = makeCtx();
    requestId(req, res, next);
    expect(req.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('sets X-Request-ID response header', () => {
    const { req, res, headers, next } = makeCtx();
    requestId(req, res, next);
    expect(headers['X-Request-ID']).toBe(req.id);
  });

  it('calls next()', () => {
    const { req, res, next } = makeCtx();
    requestId(req, res, next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('assigns a different ID per request', () => {
    const a = makeCtx();
    const b = makeCtx();
    requestId(a.req, a.res, a.next);
    requestId(b.req, b.res, b.next);
    expect(a.req.id).not.toBe(b.req.id);
  });
});
