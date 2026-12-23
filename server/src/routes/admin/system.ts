import { Router } from 'express';
import { z } from 'zod';
import { count, desc, eq, gte } from 'drizzle-orm';
import { db, schema } from '../../db/index.js';
import { asyncHandler } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { requireRole } from '../../middleware/auth.js';
import { env } from '../../config/env.js';
import { getEnabled, PROVIDERS, readCounter, setEnabled, type ProviderId } from '../../integrations/settings.js';
import * as ai from '../../integrations/ai.js';
import * as sms from '../../integrations/sms.js';
import * as pay from '../../integrations/payments.js';

export const systemRouter = Router();
const s = schema;

const n = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;

/** Numbers for the Command Center dashboard. */
systemRouter.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const pendingTables = [s.products, s.projects, s.articles, s.ideas, s.services, s.industries];
    const [newLeads, leadsThisWeek, products, projects, subscribers, pending, recentLeads] = await Promise.all([
      n(db.select({ n: count() }).from(s.leads).where(eq(s.leads.status, 'NEW'))),
      n(db.select({ n: count() }).from(s.leads).where(gte(s.leads.createdAt, weekAgo))),
      n(db.select({ n: count() }).from(s.products)),
      n(db.select({ n: count() }).from(s.projects)),
      n(db.select({ n: count() }).from(s.subscribers).where(eq(s.subscribers.active, true))),
      Promise.all(pendingTables.map((t) => n(db.select({ n: count() }).from(t).where(eq(t.publish, 'PENDING_APPROVAL'))))),
      db.select().from(s.leads).orderBy(desc(s.leads.createdAt)).limit(6),
    ]);
    res.json({
      newLeads,
      leadsThisWeek,
      products,
      projects,
      subscribers,
      pendingApproval: pending.reduce((a, b) => a + b, 0),
      aiRepliesThisMonth: await readCounter('ai.calls'),
      smsThisMonth: await readCounter('sms.sent'),
      recentLeads,
    });
  }),
);

/** Integrations page: which providers are configured (keys present) and switched on. */
systemRouter.get(
  '/integrations',
  requireRole('SUPER_ADMIN'),
  asyncHandler(async (_req, res) => {
    const configured: Record<ProviderId, boolean> = {
      openai: ai.configured('openai'),
      anthropic: ai.configured('anthropic'),
      gemini: ai.configured('gemini'),
      ollama: ai.configured('ollama'),
      afromessage: sms.configured('afromessage'),
      smsethiopia: sms.configured('smsethiopia'),
      chapa: pay.configured('chapa'),
      santimpay: pay.configured('santimpay'),
    };
    res.json({
      providers: PROVIDERS,
      enabled: await getEnabled(),
      configured,
      order: { ai: [env.AI_PRIMARY, env.AI_BACKUP], sms: [env.SMS_PRIMARY, env.SMS_BACKUP] },
      usage: { aiReplies: await readCounter('ai.calls'), aiLimit: env.AI_MONTHLY_CALL_LIMIT, sms: await readCounter('sms.sent') },
      payments: {
        verified: await n(db.select({ n: count() }).from(s.payments).where(eq(s.payments.status, 'SUCCESS'))),
        pending: await n(db.select({ n: count() }).from(s.payments).where(eq(s.payments.status, 'PENDING'))),
      },
    });
  }),
);

const providerId = z.enum([...PROVIDERS.ai, ...PROVIDERS.sms, ...PROVIDERS.payments] as [ProviderId, ...ProviderId[]]);

systemRouter.put(
  '/integrations/:id',
  requireRole('SUPER_ADMIN'),
  asyncHandler(async (req, res) => {
    const id = providerId.parse(req.params.id);
    const { enabled } = z.object({ enabled: z.boolean() }).parse(req.body);
    const all = await setEnabled(id, enabled);
    await audit(req, enabled ? 'enable' : 'disable', 'Integration', id);
    res.json(all);
  }),
);

systemRouter.post(
  '/integrations/:id/test',
  requireRole('SUPER_ADMIN'),
  asyncHandler(async (req, res) => {
    const id = providerId.parse(req.params.id);
    let result: { ok: boolean; message: string };
    if ((PROVIDERS.ai as readonly string[]).includes(id)) result = await ai.testAi(id as 'openai');
    else if ((PROVIDERS.sms as readonly string[]).includes(id)) result = await sms.testSms(id as 'afromessage');
    else
      result = pay.configured(id as 'chapa')
        ? { ok: true, message: 'Keys present. Run a sandbox payment to finish testing.' }
        : { ok: false, message: 'Not configured: add the keys in server/.env' };
    await audit(req, 'test', 'Integration', id, result);
    res.json(result);
  }),
);

systemRouter.get(
  '/audit',
  requireRole('GENERAL_MANAGER'),
  asyncHandler(async (_req, res) => {
    const rows = await db
      .select({ log: s.auditLogs, userName: s.users.name })
      .from(s.auditLogs)
      .leftJoin(s.users, eq(s.users.id, s.auditLogs.userId))
      .orderBy(desc(s.auditLogs.createdAt))
      .limit(300);
    res.json(rows.map((r) => ({ ...r.log, userName: r.userName })));
  }),
);
