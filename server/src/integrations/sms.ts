import { env, has } from '../config/env.js';
import { bumpCounter, getEnabled } from './settings.js';

/**
 * SMS gateway: AfroMessage first, SMSEthiopia as backup.
 * Amharic text is sent as Unicode: one SMS holds 70 characters, so keep templates short.
 *
 * NOTE for developers: check both providers' current API docs before going live.
 * AfroMessage: https://afromessage.com (developer section in your account).
 * SMSEthiopia: the request format below is a placeholder — adapt it to their documentation.
 */

type SmsProvider = 'afromessage' | 'smsethiopia';

export function configured(p: SmsProvider) {
  if (p === 'afromessage') return has(env.AFROMESSAGE_TOKEN);
  return has(env.SMSETHIOPIA_API_URL) && has(env.SMSETHIOPIA_API_KEY);
}

/** Converts 09xxxxxxxx / 9xxxxxxxx / +2519xxxxxxxx to 2519xxxxxxxx. */
export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('251')) return digits;
  if (digits.startsWith('0')) return `251${digits.slice(1)}`;
  return `251${digits}`;
}

async function send(p: SmsProvider, to: string, message: string) {
  const signal = AbortSignal.timeout(15_000);
  if (p === 'afromessage') {
    const params = new URLSearchParams({ to: normalizePhone(to), message });
    if (has(env.AFROMESSAGE_IDENTIFIER_ID)) params.set('from', env.AFROMESSAGE_IDENTIFIER_ID!);
    if (has(env.AFROMESSAGE_SENDER)) params.set('sender', env.AFROMESSAGE_SENDER!);
    const r = await fetch(`https://api.afromessage.com/api/send?${params}`, {
      signal,
      headers: { Authorization: `Bearer ${env.AFROMESSAGE_TOKEN}` },
    });
    const data = (await r.json().catch(() => ({}))) as { acknowledge?: string };
    if (!r.ok || data.acknowledge !== 'success') throw new Error(`AfroMessage ${r.status}`);
    return;
  }
  // SMSEthiopia — adapt the request body fields to their current API documentation if needed.
  const r = await fetch(env.SMSETHIOPIA_API_URL!, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${env.SMSETHIOPIA_API_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ to: normalizePhone(to), message }),
  });
  if (!r.ok) {
    const body = (await r.json().catch(() => ({}))) as { message?: string; error?: string };
    throw new Error(`SMSEthiopia ${r.status}: ${body.message ?? body.error ?? 'unknown error'}`);
  }
}

/** Sends one SMS through the first working provider. Never throws: returns which provider was used. */
export async function sendSms(to: string, message: string) {
  const enabled = await getEnabled();
  const order = [env.SMS_PRIMARY, env.SMS_BACKUP].filter(
    (p, i, all): p is SmsProvider => (p === 'afromessage' || p === 'smsethiopia') && all.indexOf(p) === i,
  );
  for (const p of order) {
    if (!enabled[p] || !configured(p)) continue;
    try {
      await send(p, to, message);
      await bumpCounter('sms.sent');
      return { ok: true, provider: p };
    } catch (err) {
      console.warn(`SMS provider ${p} failed:`, (err as Error).message);
    }
  }
  return { ok: false, provider: null };
}

export async function testSms(p: SmsProvider) {
  if (!configured(p)) return { ok: false, message: 'Not configured: add the credentials in server/.env' };
  if (!has(env.LEAD_ALERT_PHONE)) return { ok: false, message: 'Set LEAD_ALERT_PHONE in server/.env to receive the test SMS' };
  try {
    await send(p, env.LEAD_ALERT_PHONE!, 'EngelsTech test SMS: connection OK.');
    return { ok: true, message: `Test SMS sent to ${env.LEAD_ALERT_PHONE}` };
  } catch (err) {
    return { ok: false, message: (err as Error).message };
  }
}
