import express, { Router } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env, isProd } from './config/env.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { requestId } from './middleware/requestId.js';
import { requestLogger } from './middleware/logger.js';
import { publicRouter } from './routes/public.js';
import { authRouter } from './routes/auth.js';
import { paymentsRouter } from './routes/payments.js';
import { contentRouter } from './routes/admin/content.js';
import { leadsRouter } from './routes/admin/leads.js';
import { usersRouter } from './routes/admin/users.js';
import { systemRouter } from './routes/admin/system.js';
import { sql } from 'drizzle-orm';
import { db } from './db/index.js';

export function createApp() {
  const app = express();

  // Behind Nginx on Hostinger: trust the first proxy so rate limits see the real visitor IP.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(requestId);
  app.use(requestLogger);
  app.use(compression());

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
        },
      },
    }),
  );
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(cookieParser());

  // Payment webhooks need the raw body, so they are mounted before the JSON parser.
  app.use('/api/payments', paymentsRouter);
  app.use(express.json({ limit: '1mb' }));

  const api = Router();
  const startTime = new Date();
  api.get('/health', async (_req, res) => {
    await db.execute(sql`select 1`);
    res.json({
      ok: true,
      time: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime.getTime()) / 1000),
      env: env.NODE_ENV,
    });
  });
  api.use('/public', publicRouter);
  api.use('/auth', authRouter);

  const admin = Router();
  admin.use(requireAuth);
  admin.use('/content', contentRouter);
  admin.use('/leads', leadsRouter);
  admin.use('/users', usersRouter);
  admin.use('/', systemRouter);
  api.use('/admin', admin);

  app.use('/api', api);
  app.use('/api', notFound);

  // In production the API can also serve the built website (client/dist).
  const here = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = path.resolve(here, '../../client/dist');
  if (isProd && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '7d', index: false }));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
