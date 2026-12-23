import { env } from './config/env.js';
import { createApp } from './app.js';
import { pool } from './db/index.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`✅ EngelsTech API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Close the database cleanly when PM2 restarts or stops the app.
const shutdown = async () => {
  server.close();
  await pool.end();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
