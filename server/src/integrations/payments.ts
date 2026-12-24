import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, has } from '../config/env.js';
import { eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { HttpError } from '../lib/http.js';
import { getEnabled } from './settings.js';

/**
 * Payment gateway: Chapa (Telebirr, CBE Birr, M-Pesa, cards) and SantimPay.
 *
 * GOLDEN RULE: a payment counts only after the provider's VERIFY API confirms it on the server.
 * Never trust the browser redirect or the webhook body alone.
 *
 * Docs: https://developer.chapa.co — always test with Chapa test keys first.
 */

const CHAPA = 'https://api.chapa.co/v1';

export function configured(p: 'chapa' | 'santimpay') {
  if (p === 'chapa') return has(env.CHAPA_SECRET_KEY);
  return has(env.SANTIMPAY_MERCHANT_ID) && has(env.SANTIMPAY_PRIVATE_KEY);
}

export async function startChapaPayment(input: {
  amount: number;
  purpose: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}) {
  const enabled = await getEnabled();
  if (!enabled.chapa || !configured('chapa')) throw new HttpError(503, 'Online payment is not available yet. Please contact us.');

  const txRef = `ET-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  await db.insert(schema.payments).values({
    provider: 'chapa',
    txRef,
    amount: input.amount.toFixed(2),
    purpose: input.purpose,
    payerEmail: input.email,
    payerName: [input.firstName, input.lastName].filter(Boolean).join(' ') || null,
    payerPhone: input.phone,
  });

  const r = await fetch(`${CHAPA}/transaction/initialize`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.CHAPA_SECRET_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: String(input.amount),
      currency: 'ETB',
      email: input.email,
      first_name: input.firstName,
      last_name: input.lastName,
      phone_number: input.phone,
      tx_ref: txRef,
      callback_url: `${env.CLIENT_URL}/api/payments/chapa/webhook`,
      return_url: `${env.CLIENT_URL}/payment/complete?ref=${txRef}`,
      customization: { title: 'EngelsTech', description: input.purpose.slice(0, 50) },
    }),
  });
  const data = (await r.json()) as { status?: string; data?: { checkout_url?: string }; message?: unknown };
  if (!r.ok || data.status !== 'success' || !data.data?.checkout_url) {
    throw new HttpError(502, 'Could not start the payment. Please try again or contact us.');
  }
  return { txRef, checkoutUrl: data.data.checkout_url };
}

/** Asks Chapa whether a payment really succeeded, then updates our record. */
export async function verifyChapaPayment(txRef: string) {
  const [payment] = await db.select().from(schema.payments).where(eq(schema.payments.txRef, txRef));
  if (!payment) throw new HttpError(404, 'Payment not found.');
  if (payment.status === 'SUCCESS') return payment;

  const r = await fetch(`${CHAPA}/transaction/verify/${encodeURIComponent(txRef)}`, {
    headers: { Authorization: `Bearer ${env.CHAPA_SECRET_KEY}` },
  });
  const data = (await r.json().catch(() => ({}))) as { status?: string; data?: { status?: string; amount?: string } };
  const paid = r.ok && data.status === 'success' && data.data?.status === 'success';
  const amountMatches = paid && Number(data.data?.amount) === Number(payment.amount);

  const [updated] = await db
    .update(schema.payments)
    .set({
      status: paid && amountMatches ? 'SUCCESS' : paid ? 'FAILED' : payment.status,
      verifiedAt: paid && amountMatches ? new Date() : null,
      raw: JSON.parse(JSON.stringify(data)),
    })
    .where(eq(schema.payments.txRef, txRef))
    .returning();
  return updated;
}

/** Checks the webhook signature (HMAC-SHA256 of the raw body with your webhook secret). */
export function chapaSignatureValid(rawBody: Buffer, signature?: string) {
  if (!has(env.CHAPA_WEBHOOK_SECRET) || !signature) return false;
  const expected = crypto.createHmac('sha256', env.CHAPA_WEBHOOK_SECRET!).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ─── SantimPay ───────────────────────────────────────────────

/** Private key stored in .env as a single line with literal \n. Expand before use. */
function santimPrivateKey() {
  const raw = env.SANTIMPAY_PRIVATE_KEY!;
  return raw.includes('\\n') ? raw.replace(/\\n/g, '\n') : raw;
}

function santimBase() {
  return (env.SANTIMPAY_BASE_URL ?? 'https://services.santimpay.com/api/v1/gateway').replace(/\/$/, '');
}

export async function startSantimPayment(input: {
  amount: number;
  purpose: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}) {
  const enabled = await getEnabled();
  if (!enabled.santimpay || !configured('santimpay'))
    throw new HttpError(503, 'Online payment is not available yet. Please contact us.');

  const txRef = `ET-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  await db.insert(schema.payments).values({
    provider: 'santimpay',
    txRef,
    amount: input.amount.toFixed(2),
    purpose: input.purpose,
    payerEmail: input.email,
    payerName: [input.firstName, input.lastName].filter(Boolean).join(' ') || null,
    payerPhone: input.phone,
  });

  const token = jwt.sign(
    {
      merchant_id: env.SANTIMPAY_MERCHANT_ID,
      amount: input.amount,
      currency: 'ETB',
      tx_ref: txRef,
      description: input.purpose.slice(0, 100),
      payer_name: [input.firstName, input.lastName].filter(Boolean).join(' ') || undefined,
      payer_email: input.email,
      payer_phone: input.phone,
      cancel_url: `${env.CLIENT_URL}/payment/cancel?ref=${txRef}`,
      success_url: `${env.CLIENT_URL}/payment/complete?ref=${txRef}`,
      notify_url: `${env.CLIENT_URL}/api/payments/santimpay/webhook`,
    },
    santimPrivateKey(),
    { algorithm: 'ES256' },
  );

  const r = await fetch(`${santimBase()}/payment/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const data = (await r.json().catch(() => ({}))) as { payment_url?: string; status?: string; message?: unknown };
  if (!r.ok || !data.payment_url) {
    throw new HttpError(502, 'Could not start the payment. Please try again or contact us.');
  }
  return { txRef, checkoutUrl: data.payment_url };
}

/** Asks SantimPay whether a payment succeeded, then updates our record. */
export async function verifySantimPayment(txRef: string) {
  const [payment] = await db.select().from(schema.payments).where(eq(schema.payments.txRef, txRef));
  if (!payment) throw new HttpError(404, 'Payment not found.');
  if (payment.status === 'SUCCESS') return payment;

  const token = jwt.sign(
    { merchant_id: env.SANTIMPAY_MERCHANT_ID, tx_ref: txRef },
    santimPrivateKey(),
    { algorithm: 'ES256' },
  );
  const r = await fetch(`${santimBase()}/payment/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const data = (await r.json().catch(() => ({}))) as {
    payment_status?: string; amount?: string; status?: string;
  };
  const paid = r.ok && data.payment_status === 'COMPLETED';
  const amountMatches = paid && Number(data.amount) === Number(payment.amount);

  const [updated] = await db
    .update(schema.payments)
    .set({
      status: paid && amountMatches ? 'SUCCESS' : paid ? 'FAILED' : payment.status,
      verifiedAt: paid && amountMatches ? new Date() : null,
      raw: JSON.parse(JSON.stringify(data)),
    })
    .where(eq(schema.payments.txRef, txRef))
    .returning();
  return updated;
}

/** Checks the SantimPay webhook HMAC-SHA256 signature (if a webhook secret is configured). */
export function santimSignatureValid(rawBody: Buffer, signature?: string) {
  if (!has(env.SANTIMPAY_WEBHOOK_SECRET) || !signature) return false;
  const expected = crypto.createHmac('sha256', env.SANTIMPAY_WEBHOOK_SECRET!).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
