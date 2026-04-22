export const ROUTE_MAPPINGS = {
  '/api/auth/*': '/api/auth/*',
  '/api/auth/sign-in': '/api/auth/sign-in',
  '/api/auth/sign-up': '/api/auth/sign-up',
  '/api/auth/sign-out': '/api/auth/sign-out',
  '/api/auth/forgot-password': '/api/auth/forgot-password',
  '/api/auth/reset-password': '/api/auth/reset-password',
  '/api/auth/verify-email': '/api/auth/verify-email',
  '/api/auth/get-session': '/api/auth/get-session',
  '/api/auth/callback/github': '/api/auth/callback/github',
  '/api/auth/callback/google': '/api/auth/callback/google',
  
  '/products': '/api/client/loan-products',
  '/products/options': '/api/client/loan-products/options',
  '/products/:id': '/api/client/loan-products/:id',
  '/products/:id/terms': '/api/client/loan-products/:id/terms',
  
  '/applications': '/api/client/loan-applications',
  '/applications/my': '/api/client/loan-applications/my',
  '/applications/:id': '/api/client/loan-applications/:id',
  '/applications/:id/status': '/api/client/loan-applications/:id/status',
  '/applications/:id/notes': '/api/client/loan-applications/:id/notes',
  '/applications/:id/documents': '/api/client/loan-applications/:id/documents',
  
  '/my-loans': '/api/client/loans/my',
  '/my-loans/:id': '/api/client/loans/:id',
  
  '/schedule/:loanId': '/api/client/installments/my/loan/:loanId',
  
  '/payments': '/api/client/payments',
  '/payments/history': '/api/client/payments',

  '/check-discounting': '/api/client/check-discounting',
  '/check-discounting/limit': '/api/client/check-discounting/limit',
  '/check-discounting/notifications': '/api/client/check-discounting/notifications',
  '/check-discounting/notifications/:id/read': '/api/client/check-discounting/notifications/:id/read',
  '/check-discounting/:id': '/api/client/check-discounting/:id',
  '/check-discounting/:id/cancel': '/api/client/check-discounting/:id/cancel',
  '/check-discounting/:id/notes': '/api/client/check-discounting/:id/notes',
  '/check-discounting/:id/documents': '/api/client/check-discounting/:id/documents',
} as const;

export const PUBLIC_ROUTES = [
  '/api/auth/*',
  '/api/auth/sign-in',
  '/api/auth/sign-up',
  '/api/auth/sign-out',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/verify-email',
  '/api/auth/get-session',
  '/api/auth/callback/github',
  '/api/auth/callback/google',
  '/products',
  '/products/options',
  '/health',
  '/docs',
] as const;

// Note: /products/:id and /products/:id/terms are also public but matched
// dynamically by isPublicRoute via the wildcard check on isAllowedRoute.

export const AUTHENTICATED_ROUTES = [
  '/applications',
  '/applications/my',
  '/applications/:id',
  '/applications/:id/status',
  '/applications/:id/notes',
  '/applications/:id/documents',
  '/my-loans',
  '/my-loans/:id',
  '/schedule/:loanId',
  '/payments',
  '/payments/history',
  '/check-discounting',
  '/check-discounting/limit',
  '/check-discounting/notifications',
  '/check-discounting/notifications/:id/read',
  '/check-discounting/:id',
  '/check-discounting/:id/cancel',
  '/check-discounting/:id/notes',
  '/check-discounting/:id/documents',
] as const;

export function isPublicRoute(path: string): boolean {
  if (path.startsWith('/docs')) return true;
  // All /products/* paths are public (read-only product catalogue)
  if (path.startsWith('/products')) return true;
  return PUBLIC_ROUTES.some(route => {
    if (route === path) return true;
    if (route.endsWith('/*')) {
      const baseRoute = route.slice(0, -2);
      return path.startsWith(baseRoute);
    }
    return false;
  });
}

export function isAllowedRoute(path: string): boolean {
  return Object.keys(ROUTE_MAPPINGS).some(route => {
    if (route === path) return true;
    if (route.endsWith('/*')) {
      const baseRoute = route.slice(0, -2);
      return path.startsWith(baseRoute);
    }
    if (route.includes(':')) {
      const pattern = route.replace(/:[^/]+/g, '[^/]+');
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(path);
    }
    if (path.startsWith('/docs') || path === '/health') return true;
    return false;
  });
}

export function mapRouteToBackend(clientPath: string): string {
  for (const [clientRoute, backendRoute] of Object.entries(ROUTE_MAPPINGS)) {
    if (clientRoute === clientPath) {
      return backendRoute;
    }
    
    if (clientRoute.endsWith('/*')) {
      const baseRoute = clientRoute.slice(0, -2);
      if (clientPath.startsWith(baseRoute)) {
        return clientPath;
      }
    }
    
    if (clientRoute.includes(':')) {
      const pattern = clientRoute.replace(/:[^/]+/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = clientPath.match(regex);
      
      if (match) {
        let mappedPath: string = backendRoute;
        const params = clientRoute.match(/:[^/]+/g) || [];
        
        params.forEach((param, index) => {
          mappedPath = mappedPath.replace(param, match[index + 1]);
        });
        
        return mappedPath;
      }
    }
  }
  
  return clientPath;
}
