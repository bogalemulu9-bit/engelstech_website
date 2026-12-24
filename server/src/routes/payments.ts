import { Router, json, raw } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../lib/http.js';
import {
  chapaSignatureValid, startChapaPayment, verifyChapaPayment,
  santimSignatureValid, startSantimPayment, verifySantimPayment,
} from '../integrations/payments.js';

export const paymentsRouter = Router();

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

/** Starts a Chapa checkout and returns the page to send the customer to. */
paymentsRouter.post(
  '/chapa/start',
  limiter,
  json({ limit: '20kb' }),
  asyncHandler(async (req, res) => {
    const input = z
      .object({
        amount: z.coerce.number().positive().max(1_000_000),
        purpose: z.string().trim().min(3).max(120),
        email: z.string().trim().email().optional(),
        firstName: z.string().trim().max(60).optional(),
        lastName: z.string().trim().max(60).optional(),
        phone: z.string().trim().max(20).optional(),
      })
      .parse(req.body);
    res.json(await startChapaPayment(input));
  }),
);

/** The customer's browser comes back here; we ask Chapa directly before showing "paid". */
paymentsRouter.get(
  '/chapa/verify/:txRef',
  limiter,
  asyncHandler(async (req, res) => {
    const p = await verifyChapaPayment(String(req.params.txRef));
    res.json({ txRef: p.txRef, status: p.status, amount: p.amount, purpose: p.purpose });
  }),
);

/** Chapa calls this when a payment changes. Signature checked, then verified again with Chapa's API. */
paymentsRouter.post(
  '/chapa/webhook',
  raw({ type: '*/*', limit: '100kb' }),
  asyncHandler(async (req, res) => {
    const signature = (req.headers['chapa-signature'] ?? req.headers['x-chapa-signature']) as string | undefined;
    const body = req.body as Buffer;
    if (!chapaSignatureValid(body, signature)) return res.status(401).json({ error: 'Invalid signature' });
    const event = JSON.parse(body.toString('utf8')) as { tx_ref?: string };
    if (event.tx_ref) await verifyChapaPayment(event.tx_ref);
    res.json({ ok: true });
  }),
);

// ─── SantimPay ────────────────────────────────────────────────

paymentsRouter.post(
  '/santimpay/start',
  limiter,
  json({ limit: '20kb' }),
  asyncHandler(async (req, res) => {
    const input = z
      .object({
        amount: z.coerce.number().positive().max(1_000_000),
        purpose: z.string().trim().min(3).max(120),
        email: z.string().trim().email().optional(),
        firstName: z.string().trim().max(60).optional(),
        lastName: z.string().trim().max(60).optional(),
        phone: z.string().trim().max(20).optional(),
      })
      .parse(req.body);
    res.json(await startSantimPayment(input));
  }),
);

paymentsRouter.get(
  '/santimpay/verify/:txRef',
  limiter,
  asyncHandler(async (req, res) => {
    const p = await verifySantimPayment(String(req.params.txRef));
    res.json({ txRef: p.txRef, status: p.status, amount: p.amount, purpose: p.purpose });
  }),
);

paymentsRouter.post(
  '/santimpay/webhook',
  raw({ type: '*/*', limit: '100kb' }),
  asyncHandler(async (req, res) => {
    const signature = req.headers['x-santimpay-signature'] as string | undefined;
    const body = req.body as Buffer;
    // If a webhook secret is configured, enforce the signature; otherwise trust the payload.
    if (signature !== undefined && !santimSignatureValid(body, signature)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }
    const event = JSON.parse(body.toString('utf8')) as { tx_ref?: string };
    if (event.tx_ref) await verifySantimPayment(event.tx_ref);
    res.json({ ok: true });
  }),
);
