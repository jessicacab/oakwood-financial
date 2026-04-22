# Moderator Gateway

## 🎯 Overview

The **Moderator Gateway** is a reverse proxy and API abstraction layer that sits between client-facing applications and the backend API. It provides security through route obfuscation, authentication middleware, and controlled access to internal services.

### Purpose

- **API Abstraction**: Hide internal API structure from external clients
- **Security Layer**: Validate authentication before proxying requests
- **Route Obfuscation**: Map clean client URLs to internal API endpoints
- **Centralized CORS**: Single point for cross-origin configuration
- **API Documentation**: Expose clean, client-facing API docs

### Architecture

```
┌─────────────────┐
│  Client Apps    │
│  (loan_client,  │
│   back-office)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Moderator    │  ← You are here
│    Gateway      │
│  (port 3001)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Backend API   │
│  (port 3000)    │
└─────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Backend API running on `http://localhost:3000`
- PostgreSQL database configured

### Installation

```bash
# Install dependencies (from workspace root)
npm install
```

### Environment Setup

Create `apps/moderator/.env`:

```env
NODE_ENV=development
HOST=localhost
PORT=3001
API_URL=http://localhost:3000
CLIENT_ORIGIN=http://localhost:4200
```

### Run Development Server

```bash
# From workspace root
npx nx serve moderator

# OR
cd apps/moderator
npm run serve
```

Gateway will be available at: `http://localhost:3001`

---

## 📚 Route Mapping

The gateway translates clean, client-facing URLs to internal API endpoints.

### Authentication Routes

All `better-auth` endpoints use the `/api/auth/*` prefix:

| Client URL | Backend API | Public |
|------------|-------------|--------|
| `POST /api/auth/sign-in` | `/api/auth/sign-in` | ✅ |
| `POST /api/auth/sign-up` | `/api/auth/sign-up` | ✅ |
| `POST /api/auth/sign-out` | `/api/auth/sign-out` | ✅ |
| `GET /api/auth/get-session` | `/api/auth/get-session` | ✅ |
| `POST /api/auth/forgot-password` | `/api/auth/forgot-password` | ✅ |
| `GET /api/auth/callback/google` | `/api/auth/callback/google` | ✅ |
| `GET /api/auth/callback/github` | `/api/auth/callback/github` | ✅ |

### Loan Products

| Client URL | Backend API | Public |
|------------|-------------|--------|
| `GET /products` | `/api/client/loan-products` | ✅ |
| `GET /products/options` | `/api/client/loan-products/options` | ✅ |
| `GET /products/:id` | `/api/client/loan-products/:id` | ✅ |

### Loan Applications

| Client URL | Backend API | Public |
|------------|-------------|--------|
| `GET /applications` | `/api/client/loan-applications` | 🔒 |
| `POST /applications` | `/api/client/loan-applications` | 🔒 |
| `GET /applications/my` | `/api/client/loan-applications/my` | 🔒 |
| `GET /applications/:id` | `/api/client/loan-applications/:id` | 🔒 |
| `PATCH /applications/:id/status` | `/api/client/loan-applications/:id/status` | 🔒 |
| `POST /applications/:id/notes` | `/api/client/loan-applications/:id/notes` | 🔒 |

### Loans

| Client URL | Backend API | Public |
|------------|-------------|--------|
| `GET /my-loans` | `/api/client/loans/my` | 🔒 |
| `GET /my-loans/:id` | `/api/client/loans/:id` | 🔒 |

### Payment Schedule

| Client URL | Backend API | Public |
|------------|-------------|--------|
| `GET /schedule` | `/api/client/installments` | 🔒 |
| `GET /schedule/:loanId` | `/api/client/installments/:loanId` | 🔒 |

### Payments

| Client URL | Backend API | Public |
|------------|-------------|--------|
| `POST /payments` | `/api/client/payments` | 🔒 |
| `GET /payments/history` | `/api/client/payments` | 🔒 |

### Utility Routes

| Client URL | Description | Public |
|------------|-------------|--------|
| `GET /health` | Health check endpoint | ✅ |
| `GET /docs` | Swagger API documentation | ✅ |

Legend: ✅ Public | 🔒 Requires Authentication

---

## 🔐 Authentication

### Overview

The gateway uses cookie-based authentication with `better-auth`. Sessions are validated before proxying protected routes to the backend API.

### Cookie Name

```
better-auth.session_token
```

### Authentication Flow

1. **Client** sends login request to `POST /api/auth/sign-in`
2. **Gateway** proxies request to backend API
3. **Backend** validates credentials and creates session
4. **Gateway** forwards `Set-Cookie` header to client
5. **Client** includes cookie in subsequent requests
6. **Gateway** validates cookie presence for protected routes
7. **Gateway** proxies request with cookie to backend

### Protected Routes

Routes requiring authentication are checked by middleware before proxying:

```javascript
const sessionCookie = req.headers.cookie?.includes('better-auth.session_token');

if (!sessionCookie) {
  return res.status(401).json({ 
    error: 'Unauthorized',
    message: 'Authentication required for this route'
  });
}
```

### CORS Configuration

CORS is configured to allow credentials (cookies) from trusted origins:

```javascript
app.use(cors({
  origin: env.CLIENT_ORIGIN,
  credentials: true,
}));
```

**Note**: Clients must include `credentials: 'include'` in fetch options to send cookies.

---

## 📖 API Documentation

Interactive API documentation is available via Swagger UI.

### Access

```
http://localhost:3001/docs
```

### Features

- **OpenAPI 3.0 Specification**: Complete API contract
- **Request Examples**: Sample payloads for all endpoints
- **Response Schemas**: Detailed response structures
- **Authentication**: Cookie auth configured (`better-auth.session_token`)
- **Try It Out**: Test endpoints directly from the browser

### Swagger Configuration

Located in: `apps/moderator/src/config/swagger.ts`

The specification documents **client-facing routes only** (internal API structure is hidden).

---

## ⚙️ Configuration

### Environment Variables

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `NODE_ENV` | string | `development` | Environment mode |
| `HOST` | string | `localhost` | Gateway host |
| `PORT` | number | `3001` | Gateway port |
| `API_URL` | string | `http://localhost:3000` | Backend API URL |
| `CLIENT_ORIGIN` | string | `http://localhost:4200` | Frontend client URL (for CORS) |

### Route Mapper Configuration

Route mappings are defined in `apps/moderator/src/config/route-mapper.ts`:

```typescript
export const ROUTE_MAPPINGS = {
  '/api/auth/*': '/api/auth/*',              // Pass-through (wildcard)
  '/products': '/api/client/loan-products',
  '/applications': '/api/client/loan-applications',
  '/my-loans': '/api/client/loans/my',
  '/schedule': '/api/client/installments',
  '/payments': '/api/client/payments',
} as const;
```

**Key Features:**
- **Wildcard support**: `/api/auth/*` matches all auth endpoints
- **Dynamic parameters**: `/applications/:id` → `/api/client/loan-applications/:id`
- **Type-safe**: Uses TypeScript `as const` for route definitions

### Public Routes

Routes accessible without authentication:

```typescript
export const PUBLIC_ROUTES = [
  '/api/auth/*',
  '/products',
  '/products/options',
  '/health',
  '/docs',
] as const;
```

---

## 🔧 Development

### Project Structure

```
apps/moderator/
├── src/
│   ├── main.ts                     # Express server entry point
│   ├── config/
│   │   ├── env.ts                  # Environment configuration
│   │   ├── route-mapper.ts         # Route mapping logic
│   │   └── swagger.ts              # OpenAPI specification
│   └── assets/                     # Static assets
├── package.json                    # Dependencies
├── tsconfig.json                   # TypeScript config
└── README.md                       # This file
```

### Key Files

#### `main.ts`
Express server with middleware stack:
1. CORS configuration
2. Health check endpoint
3. Swagger documentation
4. Authentication middleware
5. HTTP proxy with path rewriting

#### `route-mapper.ts`
Contains:
- `ROUTE_MAPPINGS`: Client → Backend URL mappings
- `PUBLIC_ROUTES`: Routes accessible without auth
- `AUTHENTICATED_ROUTES`: Routes requiring authentication
- `mapRouteToBackend()`: Dynamic route translation function
- `isPublicRoute()`: Check if route is public
- `isAllowedRoute()`: Check if route exists in mappings

#### `swagger.ts`
OpenAPI 3.0 specification with:
- Component schemas (User, LoanProduct, LoanApplication, etc.)
- All client-facing endpoints
- Request/response examples
- Authentication schemes

### Adding New Routes

1. **Define mapping** in `route-mapper.ts`:
```typescript
export const ROUTE_MAPPINGS = {
  // ... existing routes
  '/new-route': '/api/client/new-endpoint',
} as const;
```

2. **Set access level**:
```typescript
// For public routes
export const PUBLIC_ROUTES = [
  // ... existing routes
  '/new-route',
] as const;

// For protected routes (default is authenticated)
export const AUTHENTICATED_ROUTES = [
  // ... existing routes
  '/new-route',
] as const;
```

3. **Update Swagger** (optional) in `swagger.ts`:
```typescript
paths: {
  '/new-route': {
    get: {
      tags: ['New Feature'],
      summary: 'Description',
      // ... schema definition
    },
  },
}
```

### Testing

#### Manual Testing with cURL

**Public endpoint:**
```bash
curl http://localhost:3001/products
```

**Protected endpoint (with authentication):**
```bash
# 1. Sign in first
curl -X POST http://localhost:3001/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}' \
  -c cookies.txt

# 2. Use the session cookie
curl http://localhost:3001/my-loans \
  -b cookies.txt
```

#### Testing with Postman

1. **Sign in**: `POST http://localhost:3001/api/auth/sign-in`
   - Body: `{"email": "...", "password": "..."}`
   - Check **Cookies** tab for `better-auth.session_token`

2. **Access protected route**: `GET http://localhost:3001/my-loans`
   - Cookie will be automatically included

---

## 🚢 Deployment

### Production Build

```bash
# Build the gateway
npx nx build moderator

# Output: apps/moderator/dist/
```

### Environment Variables (Production)

```env
NODE_ENV=production
HOST=0.0.0.0
PORT=3001
API_URL=https://api.yourdomain.com
CLIENT_ORIGIN=https://app.yourdomain.com
```

### Docker Deployment

**Dockerfile** (example):
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY apps/moderator/dist ./dist

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["node", "dist/main.js"]
```

### Reverse Proxy (Nginx)

If deploying behind Nginx:

```nginx
server {
    listen 80;
    server_name gateway.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. "Route not available on client gateway"

**Cause**: Route not defined in `ROUTE_MAPPINGS`

**Solution**: Add route to `route-mapper.ts`:
```typescript
export const ROUTE_MAPPINGS = {
  '/your-route': '/api/client/your-endpoint',
} as const;
```

#### 2. "Unauthorized" on protected routes

**Cause**: Missing or invalid session cookie

**Solution**:
- Ensure client includes `credentials: 'include'` in fetch
- Check that cookie is being set during sign-in
- Verify cookie name is `better-auth.session_token`

#### 3. CORS errors

**Cause**: Client origin not configured

**Solution**: Update `CLIENT_ORIGIN` in `.env`:
```env
CLIENT_ORIGIN=http://localhost:4200
```

#### 4. Routes not proxying correctly

**Cause**: Path rewriting issue

**Solution**: Check console logs for proxy mapping:
```
[proxy] /applications → /api/client/loan-applications
```

Enable debug logging in `main.ts`.

#### 5. Backend API not reachable

**Cause**: API_URL misconfigured or backend not running

**Solution**:
- Verify backend is running: `curl http://localhost:3000/health`
- Check `API_URL` in `.env`
- Review gateway console logs for connection errors

### Debug Mode

Enable detailed logging:

```typescript
// In main.ts
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.path}`);
  console.log('Headers:', req.headers);
  next();
});
```

### Health Check

Verify gateway is running:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "service": "moderator-gateway",
  "timestamp": "2026-03-13T12:00:00.000Z"
}
```

---

## 🔒 Security Considerations

### Best Practices

1. **Environment Variables**: Never commit `.env` files
2. **CORS**: Restrict to specific origins (not `*`)
3. **Authentication**: Always validate cookies on protected routes
4. **Rate Limiting**: Consider adding rate limiting middleware
5. **HTTPS**: Use HTTPS in production
6. **Logging**: Avoid logging sensitive data (passwords, tokens)

### Rate Limiting (Recommended)

Install `express-rate-limit`:

```bash
npm install express-rate-limit
```

Add to `main.ts`:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

app.use('/api/auth/', limiter);
```

### Helmet (Security Headers)

Install `helmet`:

```bash
npm install helmet
```

Add to `main.ts`:

```typescript
import helmet from 'helmet';

app.use(helmet());
```

---

## 📊 Monitoring

### Recommended Metrics

- Request count by endpoint
- Response time (p50, p95, p99)
- Error rate (4xx, 5xx)
- Authentication success/failure rate
- Backend API latency

### Logging

Current logging in place:
- Route mapping: `[proxy] /path → /backend/path`
- Health checks: Automated service status

### Production Monitoring Tools

Consider integrating:
- **Prometheus** + Grafana for metrics
- **Sentry** for error tracking
- **Winston** for structured logging
- **Morgan** for HTTP request logging

---

## 🤝 Contributing

### Adding Features

1. Create a feature branch: `git checkout -b feat/feature-name`
2. Make changes to moderator app
3. Test locally with backend API
4. Update this README if adding new routes
5. Submit PR with description

### Code Style

- Follow existing TypeScript conventions
- Use `const` for immutable values
- Add types for all function parameters
- Document complex logic with comments

---

## 📝 License

Internal project - all rights reserved.

---

## 📞 Support

For issues or questions:
- Check troubleshooting section above
- Review backend API documentation
- Contact development team

---

## 📚 Related Documentation

- [Backend API Documentation](../api/README.md)
- [better-auth Documentation](https://better-auth.com)
- [http-proxy-middleware Docs](https://github.com/chimurai/http-proxy-middleware)
- [Express.js Documentation](https://expressjs.com)

---

**Last Updated**: March 13, 2026  
**Version**: 1.0.0
