import { env, has } from '../config/env.js';
import { asc, eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { bumpCounter, getEnabled, readCounter } from './settings.js';

/**
 * AI gateway: ChatGPT, Claude, Gemini or a local Ollama model behind one function.
 * The public website chat uses AI_PRIMARY, falls back to AI_BACKUP, and if both fail
 * it hands the visitor to a person (WhatsApp). Ollama is never used for public chat.
 */

export type ChatMessage = { role: 'user' | 'assistant'; content: string };
type Provider = 'openai' | 'anthropic' | 'gemini' | 'ollama';

const HANDOVER =
  'I could not answer that right now. Please talk to our team on WhatsApp or Telegram at 0921 973 022, or call 0911 723 914, or email info@engelstech.org.';

export function configured(p: Provider) {
  if (p === 'openai') return has(env.OPENAI_API_KEY);
  if (p === 'anthropic') return has(env.ANTHROPIC_API_KEY);
  if (p === 'gemini') return has(env.GEMINI_API_KEY);
  return has(env.OLLAMA_URL);
}

/** Company knowledge the assistant may use. Built from published website content only. */
async function knowledge() {
  const [products, services] = await Promise.all([
    db.select().from(schema.products).where(eq(schema.products.publish, 'PUBLISHED')).orderBy(asc(schema.products.sortOrder)),
    db.select().from(schema.services).where(eq(schema.services.publish, 'PUBLISHED')).orderBy(asc(schema.services.sortOrder)),
  ]);
  return [
    'You are the EngelsTech Assistant on the website of EngelsTech PLC, a licensed software and IT company in Hawassa, Ethiopia.',
    'Answer in the language the visitor uses (Amharic or English). Be brief, warm and honest.',
    'Only use the facts below. If you do not know, say so and offer phone 0911 723 914, WhatsApp/Telegram 0921 973 022, or email info@engelstech.org.',
    'Never invent prices, clients, numbers or promises. For prices, offer a free consultation or quotation.',
    'Office: South Star International Hotel, Business Building, 1st floor, Hawassa. Phones: 0911 723 914 (main), 0921 973 022 (WhatsApp, Telegram).',
    '',
    'PRODUCTS:',
    ...products.map((p) => `- ${p.name} (${p.status.toLowerCase().replace('_', ' ')}): ${p.summary}`),
    '',
    'SERVICES:',
    ...services.map((s) => `- ${s.title}: ${s.body}`),
  ].join('\n');
}

async function callProvider(p: Provider, system: string, messages: ChatMessage[]): Promise<string> {
  const signal = AbortSignal.timeout(25_000);

  if (p === 'openai') {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal,
      headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.OPENAI_MODEL, max_tokens: 500, messages: [{ role: 'system', content: system }, ...messages] }),
    });
    if (!r.ok) throw new Error(`OpenAI ${r.status}`);
    const data = (await r.json()) as { choices: { message: { content: string } }[] };
    return data.choices[0]?.message?.content ?? '';
  }

  if (p === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal,
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY!, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.ANTHROPIC_MODEL, max_tokens: 500, system, messages }),
    });
    if (!r.ok) throw new Error(`Anthropic ${r.status}`);
    const data = (await r.json()) as { content?: { type: string; text?: string }[] };
    return (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('\n');
  }

  if (p === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`;
    const r = await fetch(url, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY! },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      }),
    });
    if (!r.ok) throw new Error(`Gemini ${r.status}`);
    const data = (await r.json()) as { candidates?: { content?: { parts?: { text: string }[] } }[] };
    return data.candidates?.[0]?.content?.parts?.map((x) => x.text).join('\n') ?? '';
  }

  // Ollama (local, internal use)
  const r = await fetch(`${env.OLLAMA_URL}/api/chat`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: env.OLLAMA_MODEL, stream: false, messages: [{ role: 'system', content: system }, ...messages] }),
  });
  if (!r.ok) throw new Error(`Ollama ${r.status}`);
  const data = (await r.json()) as { message?: { content: string } };
  return data.message?.content ?? '';
}

/** Public website chat. Returns the reply and which provider answered (or "handover"). */
export async function websiteChat(messages: ChatMessage[]) {
  const limit = env.AI_MONTHLY_CALL_LIMIT;
  if ((await readCounter('ai.calls')) >= limit) return { reply: HANDOVER, provider: 'handover' as const };

  const enabled = await getEnabled();
  const order = [env.AI_PRIMARY, env.AI_BACKUP].filter(
    (p, i, all): p is Provider => ['openai', 'anthropic', 'gemini'].includes(p) && all.indexOf(p) === i,
  );
  const system = await knowledge();
  const recent = messages.slice(-10);

  for (const p of order) {
    if (!enabled[p] || !configured(p)) continue;
    try {
      const reply = (await callProvider(p, system, recent)).trim();
      if (reply) {
        await bumpCounter('ai.calls');
        return { reply, provider: p };
      }
    } catch (err) {
      console.warn(`AI provider ${p} failed:`, (err as Error).message);
    }
  }
  return { reply: HANDOVER, provider: 'handover' as const };
}

/** Used by the Integrations page "Test connection" button. */
export async function testAi(p: Provider) {
  if (!configured(p)) return { ok: false, message: 'Not configured: add the key in server/.env' };
  try {
    const reply = await callProvider(p, 'Reply with the single word: OK', [{ role: 'user', content: 'Test' }]);
    return { ok: true, message: `Connected. Reply: ${reply.slice(0, 40)}` };
  } catch (err) {
    return { ok: false, message: (err as Error).message };
  }
}
