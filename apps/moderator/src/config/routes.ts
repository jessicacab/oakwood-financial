export const PUBLIC_ROUTES = [
  '/auth/sign-in',
  '/auth/sign-up',
  '/auth/sign-out',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/callback/github',
  '/auth/callback/google',
  '/loan-products',
  '/loan-products/options',
  '/health',
  '/docs',
] as const;

export const AUTHENTICATED_ROUTES = [
  '/loan-applications',
  '/loan-applications/my',
  '/loan-applications/:id',
  '/loans',
  '/loans/my',
  '/loans/:id',
  '/installments',
  '/installments/:loanId',
  '/payments',
] as const;

export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some(route => {
    if (route === path) return true;
    
    if (route.endsWith('/*')) {
      const baseRoute = route.slice(0, -2);
      return path.startsWith(baseRoute);
    }
    
    if (path.startsWith('/docs')) return true;
    
    return false;
  });
}

export function isAllowedRoute(path: string): boolean {
  const allRoutes = [...PUBLIC_ROUTES, ...AUTHENTICATED_ROUTES];
  
  return allRoutes.some(route => {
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
    
    if (path.startsWith('/docs')) return true;
    
    return false;
  });
}
