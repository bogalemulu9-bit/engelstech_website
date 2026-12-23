import type { Request } from 'express';
import { db, schema } from '../db/index.js';

/** Records who did what. Every admin change must call this. */
export async function audit(
  req: Request,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: Record<string, unknown>,
) {
  try {
    await db.insert(schema.auditLogs).values({
      userId: req.user?.id ?? null,
      action,
      entity,
      entityId: entityId ?? null,
      details: details ? JSON.parse(JSON.stringify(details)) : null,
      ip: req.ip ?? null,
    });
  } catch (err) {
    // Never block the user's action because logging failed — but do report it.
    console.error('Audit log failed:', err);
  }
}
