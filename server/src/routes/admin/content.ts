import { Router } from 'express';
import { z } from 'zod';
import { asc, desc, eq } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import { db, schema } from '../../db/index.js';
import type { Role } from '../../db/schema.js';
import { asyncHandler, HttpError, slugify } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { hasRole, requireRole } from '../../middleware/auth.js';

/**
 * One set of routes (list / get / create / update / delete) for each kind of website content.
 * To add a new content type: add a table in src/db/schema.ts, then add an entry to RESOURCES below.
 */

const publish = z.enum(['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED']);
const delivery = z.enum(['LIVE', 'DELIVERED', 'IN_DEVELOPMENT', 'CONCEPT']);
const list = z.array(z.string().trim().min(1)).default([]);
const optionalText = z.string().trim().max(4000).nullable().optional().transform((v) => (v ? v : null));
const translations = z.record(z.string(), z.record(z.string(), z.string())).nullable().optional();

type Resource = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: PgTable & Record<string, any>;
  label: string;
  titleField: string;
  editors: Role[];
  schema: z.ZodObject<z.ZodRawShape>;
};

const RESOURCES: Record<string, Resource> = {
  products: {
    table: schema.products,
    label: 'Product',
    titleField: 'name',
    editors: ['PRODUCT_MANAGER', 'CONTENT_EDITOR'],
    schema: z.object({
      name: z.string().trim().min(2).max(160),
      slug: z.string().trim().max(80).optional(),
      category: z.string().trim().min(2).max(40),
      status: delivery,
      summary: z.string().trim().min(5).max(400),
      description: z.string().trim().max(8000).default(''),
      features: list,
      platforms: list,
      imageUrl: optionalText,
      demoUrl: optionalText,
      featured: z.boolean().default(false),
      sortOrder: z.coerce.number().int().default(0),
      publish: publish.default('DRAFT'),
      translations,
    }),
  },
  projects: {
    table: schema.projects,
    label: 'Project',
    titleField: 'title',
    editors: ['CONTENT_EDITOR', 'PRODUCT_MANAGER'],
    schema: z.object({
      title: z.string().trim().min(2).max(200),
      slug: z.string().trim().max(80).optional(),
      category: z.string().trim().min(2).max(40),
      client: optionalText,
      status: delivery,
      summary: z.string().trim().min(5).max(600),
      challenge: optionalText,
      solution: optionalText,
      result: optionalText,
      platforms: list,
      imageUrl: optionalText,
      demoUrl: optionalText,
      clientConsent: z.boolean().default(false),
      featured: z.boolean().default(false),
      sortOrder: z.coerce.number().int().default(0),
      publish: publish.default('DRAFT'),
      translations,
    }),
  },
  services: {
    table: schema.services,
    label: 'Service',
    titleField: 'title',
    editors: ['CONTENT_EDITOR'],
    schema: z.object({
      title: z.string().trim().min(2).max(160),
      slug: z.string().trim().max(80).optional(),
      body: z.string().trim().min(5).max(600),
      icon: z.string().trim().max(30).default('gear'),
      core: z.boolean().default(false),
      sortOrder: z.coerce.number().int().default(0),
      publish: publish.default('DRAFT'),
      translations,
    }),
  },
  industries: {
    table: schema.industries,
    label: 'Industry',
    titleField: 'name',
    editors: ['CONTENT_EDITOR'],
    schema: z.object({
      name: z.string().trim().min(2).max(120),
      slug: z.string().trim().max(80).optional(),
      body: z.string().trim().min(5).max(400),
      icon: z.string().trim().max(30).default('globe'),
      sortOrder: z.coerce.number().int().default(0),
      publish: publish.default('DRAFT'),
      translations,
    }),
  },
  ideas: {
    table: schema.ideas,
    label: 'Idea',
    titleField: 'name',
    editors: ['CONTENT_EDITOR', 'PRODUCT_MANAGER'],
    schema: z.object({
      name: z.string().trim().min(2).max(160),
      slug: z.string().trim().max(80).optional(),
      stage: z.enum(['Concept', 'Research', 'Prototype', 'Pilot']).default('Concept'),
      problem: z.string().trim().min(5).max(400),
      idea: z.string().trim().min(5).max(400),
      sortOrder: z.coerce.number().int().default(0),
      publish: publish.default('DRAFT'),
      translations,
    }),
  },
  articles: {
    table: schema.articles,
    label: 'Article',
    titleField: 'title',
    editors: ['SOCIAL_MEDIA_MANAGER', 'CONTENT_EDITOR'],
    schema: z.object({
      title: z.string().trim().min(2).max(200),
      slug: z.string().trim().max(80).optional(),
      category: z.string().trim().min(2).max(60),
      excerpt: z.string().trim().min(5).max(400),
      body: z.string().trim().max(50000).default(''),
      coverUrl: optionalText,
      publish: publish.default('DRAFT'),
      translations,
    }),
  },
};

/** Managers who may publish (everyone else can only save drafts or ask for approval). */
const PUBLISHERS: Role[] = ['GENERAL_MANAGER'];

export const contentRouter = Router();

for (const [path, r] of Object.entries(RESOURCES)) {
  const t = r.table;
  const canRead = requireRole(...r.editors, 'GENERAL_MANAGER');
  const canEdit = requireRole(...r.editors, ...PUBLISHERS);
  const canDelete = requireRole(...PUBLISHERS);
  const byId = (id: string) => eq(t.id, id);

  const findOne = async (id: string) => {
    // A malformed id simply means "not found".
    if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
    const [row] = await db.select().from(t).where(byId(id));
    return row as Record<string, unknown> | undefined;
  };

  contentRouter.get(
    `/${path}`,
    canRead,
    asyncHandler(async (_req, res) => {
      const order = 'sortOrder' in t ? asc(t.sortOrder) : desc(t.createdAt);
      res.json(await db.select().from(t).orderBy(order));
    }),
  );

  contentRouter.get(
    `/${path}/:id`,
    canRead,
    asyncHandler(async (req, res) => {
      const item = await findOne(String(req.params.id));
      if (!item) throw new HttpError(404, `${r.label} not found.`);
      res.json(item);
    }),
  );

  contentRouter.post(
    `/${path}`,
    canEdit,
    asyncHandler(async (req, res) => {
      const data = r.schema.parse(req.body) as Record<string, unknown>;
      if (data.publish === 'PUBLISHED' && !hasRole(req, ...PUBLISHERS)) data.publish = 'PENDING_APPROVAL';
      data.slug = slugify(String(data.slug || data[r.titleField]));
      if (path === 'articles') {
        data.authorId = req.user!.id;
        if (data.publish === 'PUBLISHED') data.publishedAt = new Date();
      }
      const [item] = (await db.insert(t).values(data).returning()) as Record<string, unknown>[];
      await audit(req, 'create', r.label, String(item.id), { title: data[r.titleField], publish: data.publish });
      res.status(201).json(item);
    }),
  );

  contentRouter.put(
    `/${path}/:id`,
    canEdit,
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const before = await findOne(id);
      if (!before) throw new HttpError(404, `${r.label} not found.`);
      // Only the fields actually sent are changed (no defaults are filled in on update).
      const data = r.schema.partial().parse(req.body) as Record<string, unknown>;
      for (const key of Object.keys(data)) if (!(key in req.body)) delete data[key];
      if (data.publish === 'PUBLISHED' && !hasRole(req, ...PUBLISHERS)) data.publish = 'PENDING_APPROVAL';
      if ('slug' in data) data.slug = slugify(String(data.slug || data[r.titleField] || before[r.titleField]));
      if (path === 'articles' && data.publish === 'PUBLISHED' && !before.publishedAt) data.publishedAt = new Date();
      const [item] = (await db.update(t).set(data).where(byId(id)).returning()) as Record<string, unknown>[];
      const action = data.publish === 'PUBLISHED' && before.publish !== 'PUBLISHED' ? 'publish' : 'update';
      await audit(req, action, r.label, id, { title: item[r.titleField], changed: Object.keys(data) });
      res.json(item);
    }),
  );

  contentRouter.delete(
    `/${path}/:id`,
    canDelete,
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const before = await findOne(id);
      if (!before) throw new HttpError(404, `${r.label} not found.`);
      await db.delete(t).where(byId(id));
      await audit(req, 'delete', r.label, id, { title: before[r.titleField] });
      res.json({ ok: true });
    }),
  );
}
