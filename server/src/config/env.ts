import 'dotenv/config';
import { z } from 'zod';

/**
 * All settings come from environment variables (server/.env).
 * The server refuses to start if a required value is missing or unsafe.
 */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),

  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  ADMIN_NAME: z.string().optional(),

  AI_PRIMARY: z.string().default('openai'),
  AI_BACKUP: z.string().default('anthropic'),
  AI_MONTHLY_CALL_LIMIT: z.coerce.number().default(3000),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-haiku-4-5-20251001'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.0-flash'),
  OLLAMA_URL: z.string().optional(),
  OLLAMA_MODEL: z.string().default('llama3.1'),

  SMS_PRIMARY: z.string().default('afromessage'),
  SMS_BACKUP: z.string().default('smsethiopia'),
  AFROMESSAGE_TOKEN: z.string().optional(),
  AFROMESSAGE_IDENTIFIER_ID: z.string().optional(),
  AFROMESSAGE_SENDER: z.string().optional(),
  SMSETHIOPIA_API_URL: z.string().optional(),
  SMSETHIOPIA_API_KEY: z.string().optional(),
  LEAD_ALERT_PHONE: z.string().optional(),

  CHAPA_SECRET_KEY: z.string().optional(),
  CHAPA_WEBHOOK_SECRET: z.string().optional(),
  SANTIMPAY_MERCHANT_ID: z.string().optional(),
  SANTIMPAY_PRIVATE_KEY: z.string().optional(),
  SANTIMPAY_BASE_URL: z.string().optional(),
  SANTIMPAY_WEBHOOK_SECRET: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid server/.env settings:');
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';

/** Empty strings in .env count as "not set". */
export const has = (v?: string) => typeof v === 'string' && v.trim().length > 0;
