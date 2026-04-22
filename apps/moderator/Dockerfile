# ---------- Stage 1: Dependencies ----------
FROM node:20-alpine AS deps
WORKDIR /app

# Copy dependency files only (better Docker caching)
COPY package.json package-lock.json ./
COPY nx.json tsconfig.base.json ./

RUN npm ci


# ---------- Stage 2: Build ----------
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build + generate pruned lockfile for production install
RUN npx nx run moderator:prune


# ---------- Stage 3: Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Install only production deps using the pruned lockfile from dist
COPY --from=builder /app/apps/moderator/dist/package.json \
                    /app/apps/moderator/dist/package-lock.json ./
RUN npm ci --omit=dev

# Copy compiled application on top (package.json already present)
COPY --from=builder /app/apps/moderator/dist ./

EXPOSE 3001
CMD ["node", "main.js"]
