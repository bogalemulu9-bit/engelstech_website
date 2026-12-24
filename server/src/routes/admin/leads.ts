import { Router } from 'express';
import { z } from 'zod';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db, schema } from '../../db/index.js';
import { asyncHandler, HttpError } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { requireRole } from '../../middleware/auth.js';

/** Contact, demo, quotation, partner, career and support requests from the website. */
export const leadsRouter = Router();
const { leads, users, subscribers } = schema;

const canSee = requireRole('GENERAL_MANAGER', 'SALES_MANAGER', 'SUPPORT_MANAGER', 'SUPPORT_AGENT');
const STATUS = ['NEW', 'IN_PROGRESS', 'WON', 'CLOSED'] as const;
const TYPES = ['CONTACT', 'DEMO', 'QUOTE', 'PARTNER', 'CAREER', 'SUPPORT'] as const;

leadsRouter.get(
  '/',
  canSee,
  asyncHandler(async (req, res) => {
    const status = z.enum(STATUS).optional().parse(req.query.status || undefined);
    const type = z.enum(TYPES).optional().parse(req.query.type || undefined);
    const page = z.coerce.number().int().min(1).default(1).parse(req.query.page || 1);
    const limit = z.coerce.number().int().min(1).max(200).default(100).parse(req.query.limit || 100);
    const roles = req.user!.roles;
    // Support agents see only what is assigned to them.
    const onlyMine = roles.length === 1 && roles[0] === 'SUPPORT_AGENT';
    const where = and(
      status ? eq(leads.status, status) : undefined,
      type ? eq(leads.type, type) : undefined,
      onlyMine ? eq(leads.assignedToId, req.user!.id) : undefined,
    );
    const [rows, [total]] = await Promise.all([
      db
        .select({ lead: leads, assignedName: users.name })
        .from(leads)
        .leftJoin(users, eq(users.id, leads.assignedToId))
        .where(where)
        .orderBy(desc(leads.createdAt))
        .limit(limit)
        .offset((page - 1) * limit),
      db.select({ n: sql<number>`count(*)::int` }).from(leads).where(where),
    ]);
    res.json({ data: rows.map((r) => ({ ...r.lead, assignedName: r.assignedName })), total: total?.n ?? 0, page, limit });
  }),
);

leadsRouter.get(
  '/subscribers',
  requireRole('GENERAL_MANAGER', 'SOCIAL_MEDIA_MANAGER'),
  asyncHandler(async (_req, res) => {
    res.json(await db.select().from(subscribers).orderBy(desc(subscribers.createdAt)));
  }),
);

leadsRouter.delete(
  '/subscribers/:id',
  requireRole('GENERAL_MANAGER', 'SOCIAL_MEDIA_MANAGER'),
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const [row] = await db.update(subscribers).set({ active: false }).where(eq(subscribers.id, id)).returning();
    if (!row) throw new HttpError(404, 'Subscriber not found.');
    await audit(req, 'unsubscribe', 'Subscriber', id);
    res.json({ ok: true });
  }),
);

leadsRouter.put(
  '/:id',
  canSee,
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        status: z.enum(STATUS).optional(),
        notes: z.string().max(4000).nullable().optional(),
        assignedToId: z.string().uuid().nullable().optional(),
      })
      .parse(req.body);
    const id = z.string().uuid().parse(req.params.id);
    const [lead] = await db.update(leads).set(data).where(eq(leads.id, id)).returning();
    if (!lead) throw new HttpError(404, 'Request not found.');
    await audit(req, 'update', 'Lead', lead.id, data);
    res.json(lead);
  }),
);
