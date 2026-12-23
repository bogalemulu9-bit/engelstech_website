import { eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';

/**
 * On/off switches for each provider, editable in Command Center → Integrations.
 * A provider works only if it is switched ON *and* its keys are in server/.env.
 */
export const PROVIDERS = {
  ai: ['openai', 'anthropic', 'gemini', 'ollama'],
  sms: ['afromessage', 'smsethiopia'],
  payments: ['chapa', 'santimpay'],
} as const;

export type ProviderId =
  | (typeof PROVIDERS.ai)[number]
  | (typeof PROVIDERS.sms)[number]
  | (typeof PROVIDERS.payments)[number];

const KEY = 'integrations.enabled';

const DEFAULTS: Record<ProviderId, boolean> = {
  openai: true,
  anthropic: true,
  gemini: false,
  ollama: false,
  afromessage: true,
  smsethiopia: false,
  chapa: true,
  santimpay: false,
};

async function read(key: string) {
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  return row?.value;
}

async function write(key: string, value: unknown) {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
}

export async function getEnabled(): Promise<Record<ProviderId, boolean>> {
  return { ...DEFAULTS, ...((await read(KEY)) as Record<string, boolean> | undefined) };
}

export async function setEnabled(id: ProviderId, on: boolean) {
  const current = await getEnabled();
  current[id] = on;
  await write(KEY, current);
  return current;
}

const monthKey = (name: string) => `counter.${name}.${new Date().toISOString().slice(0, 7)}`;

/** Simple monthly counter, e.g. AI replies this month. */
export async function bumpCounter(name: string, by = 1) {
  const key = monthKey(name);
  const value = (Number(await read(key)) || 0) + by;
  await write(key, value);
  return value;
}

export async function readCounter(name: string) {
  return Number(await read(monthKey(name))) || 0;
}
