/** Shapes of the data returned by the API (see server/src/db/schema.ts). */

export type Publish = 'DRAFT' | 'PENDING_APPROVAL' | 'PUBLISHED';
export type Delivery = 'LIVE' | 'DELIVERED' | 'IN_DEVELOPMENT' | 'CONCEPT';
export type Role =
  | 'SUPER_ADMIN' | 'GENERAL_MANAGER' | 'PRODUCT_MANAGER' | 'CONTENT_EDITOR' | 'SOCIAL_MEDIA_MANAGER'
  | 'ACADEMY_MANAGER' | 'SALES_MANAGER' | 'SUPPORT_MANAGER' | 'SUPPORT_AGENT' | 'TECHNICAL_TEAM';

type Base = { id: string; slug: string; sortOrder: number; publish: Publish; createdAt: string; updatedAt: string };
type BaseNoSort = Omit<Base, 'sortOrder'>;

export type Product = Base & {
  name: string; category: string; status: Delivery; summary: string; description: string;
  features: string[]; platforms: string[]; imageUrl: string | null; demoUrl: string | null; featured: boolean;
};
export type Project = Base & {
  title: string; category: string; client: string | null; status: Delivery; summary: string;
  challenge: string | null; solution: string | null; result: string | null; platforms: string[];
  imageUrl: string | null; demoUrl: string | null; clientConsent: boolean; featured: boolean;
};
export type Service = Base & { title: string; body: string; icon: string; core: boolean };
export type Industry = Base & { name: string; body: string; icon: string };
export type Idea = Base & { name: string; stage: string; problem: string; idea: string };
export type Article = BaseNoSort & {
  title: string; category: string; excerpt: string; body: string; coverUrl: string | null;
  publishedAt: string | null; authorName?: string | null;
};
export type HomeData = {
  products: Product[]; projects: Project[]; services: Service[]; industries: Industry[];
  ideas: Idea[]; articles: Article[]; stats: { projectCount: number };
};
export type User = { id: string; name: string; email: string; roles: Role[] };

export const STATUS_LABEL: Record<Delivery, string> = {
  LIVE: 'Live',
  DELIVERED: 'Delivered',
  IN_DEVELOPMENT: 'In development',
  CONCEPT: 'Concept',
};

export const CATEGORY_LABEL: Record<string, string> = {
  healthcare: 'Healthcare',
  finance: 'FinTech & SACCO',
  websites: 'Websites',
  pos: 'POS & Business',
  digital: 'Digital solutions',
  education: 'Education',
  hospitality: 'Hospitality',
  business: 'Business',
  custom: 'Custom',
};
