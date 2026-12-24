import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { and, asc, count, desc, eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { asyncHandler, HttpError } from '../lib/http.js';
import { env, has } from '../config/env.js';
import { sendSms } from '../integrations/sms.js';
import { websiteChat } from '../integrations/ai.js';

export const publicRouter = Router();

const { products, projects, services, industries, ideas, articles, leads, subscribers, users } = schema;

/** Cache-Control for public read-only endpoints: 60 s private, stale-while-revalidate 30 s. */
const CACHE_PUBLIC = 'private, max-age=60, stale-while-revalidate=30';

/** Everything the home page needs, in one request. */
publicRouter.get(
  '/home',
  asyncHandler(async (_req, res) => {
    const [p, pr, s, ind, id, ar, [pc]] = await Promise.all([
      db.select().from(products).where(eq(products.publish, 'PUBLISHED')).orderBy(asc(products.sortOrder)),
      db.select().from(projects).where(and(eq(projects.publish, 'PUBLISHED'), eq(projects.featured, true))).orderBy(asc(projects.sortOrder)).limit(3),
      db.select().from(services).where(eq(services.publish, 'PUBLISHED')).orderBy(asc(services.sortOrder)),
      db.select().from(industries).where(eq(industries.publish, 'PUBLISHED')).orderBy(asc(industries.sortOrder)),
      db.select().from(ideas).where(eq(ideas.publish, 'PUBLISHED')).orderBy(asc(ideas.sortOrder)).limit(3),
      db.select().from(articles).where(eq(articles.publish, 'PUBLISHED')).orderBy(desc(articles.publishedAt)).limit(3),
      db.select({ n: count() }).from(projects).where(eq(projects.publish, 'PUBLISHED')),
    ]);
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json({ products: p, projects: pr, services: s, industries: ind, ideas: id, articles: ar, stats: { projectCount: pc.n } });
  }),
);

publicRouter.get(
  '/products',
  asyncHandler(async (_req, res) => {
    const rows = await db.select().from(products).where(eq(products.publish, 'PUBLISHED')).orderBy(asc(products.sortOrder)).limit(100);
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(rows);
  }),
);

publicRouter.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const [item] = await db
      .select()
      .from(products)
      .where(and(eq(products.publish, 'PUBLISHED'), eq(products.slug, String(req.params.slug))));
    if (!item) throw new HttpError(404, 'Product not found.');
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(item);
  }),
);

const PROJECT_CATEGORIES = ['healthcare', 'finance', 'websites', 'pos', 'digital', 'education'] as const;
const ARTICLE_CATEGORIES = [
  'Software and Innovation', 'Artificial Intelligence', 'Digital Transformation',
  'Cybersecurity', 'IT Infrastructure and Networking', 'Cloud and Hosting',
  'FinTech and Digital Banking', 'Healthcare Technology', 'Business Technology',
  'Technology Guides and Tutorials',
] as const;

publicRouter.get(
  '/projects',
  asyncHandler(async (req, res) => {
    const rawCat = typeof req.query.category === 'string' ? req.query.category : 'all';
    const category = (PROJECT_CATEGORIES as readonly string[]).includes(rawCat) ? rawCat : undefined;
    const rows = await db
      .select()
      .from(projects)
      .where(and(eq(projects.publish, 'PUBLISHED'), category ? eq(projects.category, category) : undefined))
      .orderBy(asc(projects.sortOrder))
      .limit(100);
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(rows);
  }),
);

publicRouter.get(
  '/projects/:slug',
  asyncHandler(async (req, res) => {
    const [item] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.publish, 'PUBLISHED'), eq(projects.slug, String(req.params.slug))));
    if (!item) throw new HttpError(404, 'Project not found.');
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(item);
  }),
);

publicRouter.get(
  '/services',
  asyncHandler(async (_req, res) => {
    const rows = await db.select().from(services).where(eq(services.publish, 'PUBLISHED')).orderBy(asc(services.sortOrder)).limit(100);
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(rows);
  }),
);

publicRouter.get(
  '/industries',
  asyncHandler(async (_req, res) => {
    const rows = await db.select().from(industries).where(eq(industries.publish, 'PUBLISHED')).orderBy(asc(industries.sortOrder)).limit(50);
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(rows);
  }),
);

publicRouter.get(
  '/ideas',
  asyncHandler(async (_req, res) => {
    const rows = await db.select().from(ideas).where(eq(ideas.publish, 'PUBLISHED')).orderBy(asc(ideas.sortOrder)).limit(50);
    res.setHeader('Cache-Control', CACHE_PUBLIC);
    res.json(rows);
  }),
);

publicRouter.get(
  '/articles',
  asyncHandler(async (req, res) => {
    const rawCat = typeof req.query.category === 'string' ? req.query.category : undefined;
    const category = rawCat && (ARTICLE_CATEGORIES as readonly string[]).includes(rawCat) ? rawCat : undefined;
    res.json(
      await db
        .select({
          id: articles.id, slug: articles.slug, title: articles.title, category: articles.category,
          excerpt: articles.excerpt, body: articles.body, coverUrl: articles.coverUrl,
          publishedAt: articles.publishedAt,
          publish: articles.publish, createdAt: articles.createdAt, updatedAt: articles.updatedAt,
        })
        .from(articles)
        .where(and(eq(articles.publish, 'PUBLISHED'), category ? eq(articles.category, category) : undefined))
        .orderBy(desc(articles.publishedAt)),
    );
  }),
);

publicRouter.get(
  '/articles/:slug',
  asyncHandler(async (req, res) => {
    const [row] = await db
      .select({ article: articles, authorName: users.name })
      .from(articles)
      .leftJoin(users, eq(users.id, articles.authorId))
      .where(and(eq(articles.publish, 'PUBLISHED'), eq(articles.slug, String(req.params.slug))));
    if (!row) throw new HttpError(404, 'Article not found.');
    res.json({ ...row.article, authorName: row.authorName });
  }),
);

publicRouter.get(
  '/social',
  asyncHandler(async (_req, res) => {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, 'social_links'));
    res.json((row?.value as Record<string, string>) ?? {});
  }),
);

// ─── Forms (rate limited, with a hidden "website" honeypot field against bots) ───

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

const leadSchema = z
  .object({
    type: z.enum(['CONTACT', 'DEMO', 'QUOTE', 'PARTNER', 'CAREER', 'SUPPORT']).default('CONTACT'),
    name: z.string().trim().min(2, 'Please enter your name').max(120),
    email: z.string().trim().email('Please enter a valid email').max(160).optional().or(z.literal('')),
    phone: z.string().trim().max(30).optional().or(z.literal('')),
    organization: z.string().trim().max(160).optional().or(z.literal('')),
    subject: z.string().trim().max(160).optional().or(z.literal('')),
    message: z.string().trim().min(5, 'Please write a short message').max(4000),
    source: z.string().trim().max(200).optional(),
    website: z.string().max(0).optional(), // honeypot: real people leave this empty
  })
  .refine((v) => !!v.email || !!v.phone, { message: 'Please give an email or a phone number', path: ['phone'] });

publicRouter.post(
  '/leads',
  formLimiter,
  asyncHandler(async (req, res) => {
    const input = leadSchema.parse(req.body);
    const [lead] = await db
      .insert(leads)
      .values({
        type: input.type,
        name: input.name,
        email: input.email || null,
        phone: input.phone || null,
        organization: input.organization || null,
        subject: input.subject || null,
        message: input.message,
        source: input.source,
      })
      .returning({ id: leads.id });
    // Short alert to the team (kept under 70 characters for Amharic-safe SMS).
    if (has(env.LEAD_ALERT_PHONE)) {
      void sendSms(env.LEAD_ALERT_PHONE!, `New ${input.type.toLowerCase()} request: ${input.name}`.slice(0, 70));
    }
    res.status(201).json({ ok: true, id: lead.id });
  }),
);

publicRouter.post(
  '/subscribe',
  formLimiter,
  asyncHandler(async (req, res) => {
    const { email } = z.object({ email: z.string().trim().toLowerCase().email('Please enter a valid email') }).parse(req.body);
    await db.insert(subscribers).values({ email }).onConflictDoUpdate({ target: subscribers.email, set: { active: true } });
    res.status(201).json({ ok: true });
  }),
);

publicRouter.post(
  '/unsubscribe',
  formLimiter,
  asyncHandler(async (req, res) => {
    const { email } = z.object({ email: z.string().trim().toLowerCase().email('Please enter a valid email') }).parse(req.body);
    await db.update(subscribers).set({ active: false }).where(eq(subscribers.email, email));
    // Always return success so email addresses cannot be enumerated.
    res.json({ ok: true });
  }),
);

const chatLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

publicRouter.post(
  '/chat',
  chatLimiter,
  asyncHandler(async (req, res) => {
    const { messages } = z
      .object({
        messages: z
          .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(1000) }))
          .min(1)
          .max(20),
      })
      .parse(req.body);
    res.json(await websiteChat(messages));
  }),
);
