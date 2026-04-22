# ---------- Stage 1: Dependencies ----------
FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY nx.json tsconfig.base.json ./

RUN npm ci


# ---------- Stage 2: Build ----------
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx nx run api:prune


# ---------- Stage 3: Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Install production deps using pruned files
COPY --from=builder /app/apps/api/dist/package.json /app/apps/api/dist/package-lock.json ./
RUN npm ci --omit=dev

# Copy compiled output
COPY --from=builder /app/apps/api/dist ./

# Copy raw drizzle migrations next to compiled migrate.js
COPY --from=builder /app/apps/api/src/db/migrations ./apps/api/src/db/migrations

EXPOSE 3000
CMD ["node", "main.js"]