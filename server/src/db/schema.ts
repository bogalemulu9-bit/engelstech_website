/**
 * EngelsTech PLC — database schema (Drizzle ORM, PostgreSQL)
 *
 * After changing this file:
 *   npm run db:generate   → creates a new SQL migration in server/drizzle/
 *   npm run db:migrate    → applies it to the database
 */
import { sql } from 'drizzle-orm';
import {
  boolean, index, integer, jsonb, numeric, pgEnum, pgTable, text, timestamp, uuid,
} from 'drizzle-orm/pg-core';

// ─── Enums ──────────────────────────────────────────────────

export const roleEnum = pgEnum('role', [
  'SUPER_ADMIN',
  'GENERAL_MANAGER',
  'PRODUCT_MANAGER',
  'CONTENT_EDITOR',
  'SOCIAL_MEDIA_MANAGER',
  'ACADEMY_MANAGER',
  'SALES_MANAGER',
  'SUPPORT_MANAGER',
  'SUPPORT_AGENT',
  'TECHNICAL_TEAM',
]);
export type Role = (typeof roleEnum.enumValues)[number];

/** DRAFT → PENDING_APPROVAL → PUBLISHED. Only managers can publish. */
export const publishEnum = pgEnum('publish_status', ['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED']);
export type PublishStatus = (typeof publishEnum.enumValues)[number];

/** Badge on products and projects. Never show a concept as finished. */
export const deliveryEnum = pgEnum('delivery_status', ['LIVE', 'DELIVERED', 'IN_DEVELOPMENT', 'CONCEPT']);
export type DeliveryStatus = (typeof deliveryEnum.enumValues)[number];

export const leadTypeEnum = pgEnum('lead_type', ['CONTACT', 'DEMO', 'QUOTE', 'PARTNER', 'CAREER', 'SUPPORT']);
export const leadStatusEnum = pgEnum('lead_status', ['NEW', 'IN_PROGRESS', 'WON', 'CLOSED']);
export const paymentStatusEnum = pgEnum('payment_status', ['PENDING', 'SUCCESS', 'FAILED']);

// Shared columns
const id = () => uuid('id').primaryKey().defaultRandom();
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());
/** Translations, e.g. { "am": { "name": "...", "summary": "..." } } */
const translations = () => jsonb('translations').$type<Record<string, Record<string, string>>>();
const strings = (name: string) => text(name).array().notNull().default(sql`'{}'::text[]`);

// ─── Access control ─────────────────────────────────────────

export const users = pgTable('users', {
  id: id(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  roles: roleEnum('roles').array().notNull().default(sql`'{}'`),
  active: boolean('active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: id(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(), // create, update, delete, publish, login…
    entity: text('entity').notNull(), // Project, Lead, User…
    entityId: text('entity_id'),
    details: jsonb('details'),
    ip: text('ip'),
    createdAt: createdAt(),
  },
  (t) => [index('audit_entity_idx').on(t.entity, t.entityId), index('audit_created_idx').on(t.createdAt)],
);

// ─── Website content ────────────────────────────────────────

export const products = pgTable('products', {
  id: id(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(), // healthcare | finance | education | hospitality | business | custom
  status: deliveryEnum('status').notNull().default('LIVE'),
  summary: text('summary').notNull(),
  description: text('description').notNull().default(''),
  features: strings('features'),
  platforms: strings('platforms'),
  imageUrl: text('image_url'),
  demoUrl: text('demo_url'),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  publish: publishEnum('publish').notNull().default('DRAFT'),
  translations: translations(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const projects = pgTable('projects', {
  id: id(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(), // healthcare | finance | websites | pos | digital | education
  client: text('client'),
  status: deliveryEnum('status').notNull().default('DELIVERED'),
  summary: text('summary').notNull(),
  challenge: text('challenge'),
  solution: text('solution'),
  /** Only real, measured results. Leave empty until confirmed. */
  result: text('result'),
  platforms: strings('platforms'),
  imageUrl: text('image_url'),
  demoUrl: text('demo_url'),
  /** The client agreed to be named on the website. */
  clientConsent: boolean('client_consent').notNull().default(false),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  publish: publishEnum('publish').notNull().default('DRAFT'),
  translations: translations(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const services = pgTable('services', {
  id: id(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  icon: text('icon').notNull().default('gear'),
  core: boolean('core').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  publish: publishEnum('publish').notNull().default('DRAFT'),
  translations: translations(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const industries = pgTable('industries', {
  id: id(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  body: text('body').notNull(),
  icon: text('icon').notNull().default('globe'),
  sortOrder: integer('sort_order').notNull().default(0),
  publish: publishEnum('publish').notNull().default('DRAFT'),
  translations: translations(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Innovation Lab. Publish the problem and vision only — never the technical design. */
export const ideas = pgTable('ideas', {
  id: id(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  stage: text('stage').notNull().default('Concept'), // Concept | Research | Prototype | Pilot
  problem: text('problem').notNull(),
  idea: text('idea').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  publish: publishEnum('publish').notNull().default('DRAFT'),
  translations: translations(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const articles = pgTable('articles', {
  id: id(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  excerpt: text('excerpt').notNull(),
  body: text('body').notNull().default(''),
  coverUrl: text('cover_url'),
  publish: publishEnum('publish').notNull().default('DRAFT'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
  translations: translations(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ─── Customers ──────────────────────────────────────────────

export const leads = pgTable(
  'leads',
  {
    id: id(),
    type: leadTypeEnum('type').notNull().default('CONTACT'),
    status: leadStatusEnum('status').notNull().default('NEW'),
    name: text('name').notNull(),
    email: text('email'),
    phone: text('phone'),
    organization: text('organization'),
    subject: text('subject'), // product, idea or topic
    message: text('message').notNull(),
    notes: text('notes'),
    source: text('source'), // page the form was sent from
    assignedToId: uuid('assigned_to_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('leads_status_idx').on(t.status, t.createdAt),
    index('leads_assigned_idx').on(t.assignedToId),
  ],
);

export const subscribers = pgTable('subscribers', {
  id: id(),
  email: text('email').notNull().unique(),
  active: boolean('active').notNull().default(true),
  createdAt: createdAt(),
});

// ─── Payments and settings ──────────────────────────────────

export const payments = pgTable('payments', {
  id: id(),
  provider: text('provider').notNull(), // chapa | santimpay
  txRef: text('tx_ref').notNull().unique(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('ETB'),
  purpose: text('purpose').notNull(),
  payerName: text('payer_name'),
  payerEmail: text('payer_email'),
  payerPhone: text('payer_phone'),
  status: paymentStatusEnum('status').notNull().default('PENDING'),
  /** Set only after the provider's verify API confirms the payment. */
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  raw: jsonb('raw'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Non-secret settings (e.g. integration switches, monthly counters). API keys stay in server/.env. */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: updatedAt(),
});
