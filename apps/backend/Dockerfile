# ── Backend Docker Build ───────────────────────────────────────

FROM node:20-alpine AS builder
WORKDIR /app

# Copy manifests first for layer caching
COPY package.json package-lock.json* ./
COPY apps/backend/package.json ./apps/backend/
COPY packages/ ./packages/

RUN npm ci --workspace=apps/backend

COPY apps/backend/ ./apps/backend/
COPY packages/ ./packages/

# Generate Prisma client, then compile TypeScript
RUN npm run db:generate --workspace=apps/backend && \
    npm run build --workspace=apps/backend

# ── Production runner ─────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 express

# Copy only what's needed
COPY --from=builder /app/apps/backend/dist       ./dist
COPY --from=builder /app/apps/backend/prisma     ./prisma
COPY --from=builder /app/node_modules            ./node_modules
COPY --from=builder /app/apps/backend/package.json ./package.json

USER express

EXPOSE 4000
CMD ["node", "dist/server.js"]
