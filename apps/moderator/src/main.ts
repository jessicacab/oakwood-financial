import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { isPublicRoute, isAllowedRoute, mapRouteToBackend } from './config/route-mapper';
import { swaggerSpec } from './config/swagger';

const app = express();

app.use(cors({
  origin: env.CLIENT_ORIGIN,
  credentials: true,
})); 

app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'moderator-gateway',
    timestamp: new Date().toISOString() 
  });
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Loan Client API Docs',
  customCss: '.swagger-ui .topbar { display: none }',
}));

app.use((req, res, next) => {
  const path = req.path;
    console.log(path);
  if (!isAllowedRoute(path)) {
    return res.status(404).json({ 
      error: 'Not Found',
      message: 'Route not available on client gateway'
    });
  }
  
  if (isPublicRoute(path)) {
    return next();
  }
  
  const sessionCookie = req.headers.cookie?.includes('better-auth.session_token');
  
  if (!sessionCookie) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Authentication required for this route'
    });
  }
  
  next();
});

app.use('/', createProxyMiddleware({
  target: env.API_URL,
  changeOrigin: true,
  router: (req) => env.API_URL,
  pathRewrite: (path, req) => {
    const mappedPath = mapRouteToBackend(path);
    console.log(`[proxy] ${path} → ${mappedPath}`);
    return mappedPath;
  },
  on: {
    proxyReq: (proxyReq, req) => {
      if (req.headers.cookie) {
        proxyReq.setHeader('cookie', req.headers.cookie);
      }
      if (req.headers.authorization) {
        proxyReq.setHeader('authorization', req.headers.authorization);
      }
    },
    proxyRes: (proxyRes, req, res) => {
      const setCookie = proxyRes.headers['set-cookie'];
      if (setCookie) {
        res.setHeader('set-cookie', setCookie);
      }
      // Strip CORS headers from the upstream API response before they are piped
      // to the client — the moderator's own cors() middleware is the authority.
      delete proxyRes.headers['access-control-allow-origin'];
      delete proxyRes.headers['access-control-allow-credentials'];
      delete proxyRes.headers['access-control-allow-methods'];
      delete proxyRes.headers['access-control-allow-headers'];
      // Set the correct CORS headers based on the actual request origin.
      const requestOrigin = req.headers.origin;
      if (requestOrigin) {
        res.setHeader('Access-Control-Allow-Origin', requestOrigin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    },
  },
}));

app.listen(env.PORT, env.HOST, () => {
  console.log(`[ moderator ] Gateway running on http://${env.HOST}:${env.PORT}`);
  console.log(`[ moderator ] Swagger docs at http://${env.HOST}:${env.PORT}/docs`);
  console.log(`[ moderator ] Proxying to ${env.API_URL}`);
});

