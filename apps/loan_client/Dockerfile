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

RUN npx nx build loan_client


# ---------- Stage 3: Runtime ----------
FROM nginx:stable-alpine AS runner

COPY --from=builder /app/apps/loan_client/dist /usr/share/nginx/html

# React Router: fall back to index.html for client-side routing
RUN printf 'server {\n\
  listen 80;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  location / {\n\
    try_files $uri $uri/ /index.html;\n\
  }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
