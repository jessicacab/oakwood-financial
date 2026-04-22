export declare const PUBLIC_ROUTES: readonly ["/auth/sign-in", "/auth/sign-up", "/auth/sign-out", "/auth/forgot-password", "/auth/reset-password", "/auth/verify-email", "/auth/callback/github", "/auth/callback/google", "/loan-products", "/loan-products/options", "/health", "/docs"];
export declare const AUTHENTICATED_ROUTES: readonly ["/loan-applications", "/loan-applications/my", "/loan-applications/:id", "/loans", "/loans/my", "/loans/:id", "/installments", "/installments/:loanId", "/payments"];
export declare function isPublicRoute(path: string): boolean;
export declare function isAllowedRoute(path: string): boolean;
//# sourceMappingURL=routes.d.ts.map