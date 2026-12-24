# ── Stage 1: Build Express server ────────────────────────────────────────────
FROM node:20-alpine AS server-build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ .
RUN npm run build

# ── Stage 2: Build React client ──────────────────────────────────────────────
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ .
RUN npm run build

# ── Stage 3: Production runtime ──────────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app/server
ENV NODE_ENV=production

COPY --from=server-build /app/server/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Compiled API
COPY --from=server-build /app/server/dist ./dist

# Built React client — server resolves it at ../../client/dist from server/dist/
COPY --from=client-build /app/client/dist /app/client/dist

EXPOSE 4000

# Run pending DB migrations, then start the server
CMD ["sh", "-c", "node dist/db/migrate.js && node dist/index.js"]
