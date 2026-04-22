import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { z } from 'zod';
import { signIn } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

const LoginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFields = z.infer<typeof LoginSchema>;
type FieldErrors = Partial<Record<keyof LoginFields, string>>;

export function LoginForm() {
  const navigate = useNavigate();
  const [fields, setFields] = useState<LoginFields>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // const handleGoogleSignIn = async () => {
  //   setIsGoogleLoading(true);
  //   await authClient.signIn.social({
  //     provider: 'google',
  //     callbackURL: import.meta.env.VITE_APP_URL ?? window.location.origin + '/',
  //   });
  //   setIsGoogleLoading(false);
  // };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
    setServerError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = LoginSchema.safeParse(fields);
    if (!result.success) {
      const errors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof LoginFields;
        errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    setServerError('');

    await signIn.email(
      { email: result.data.email, password: result.data.password },
      {
        async onSuccess(context) {
          if (context.data?.twoFactorRedirect) {
            navigate('/two-factor-challenge');
          } else {
            navigate('/');
          }
        },
        async onError(error) {
          setIsLoading(false);
          if (error) {
            setServerError(error.error.message ?? 'Invalid email or password.');
          }
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {serverError && (
        <div className="flex items-start gap-2.5 p-3 rounded-md bg-destructive/5 border border-destructive/10">
          <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
          <p className="text-[12px] text-destructive leading-relaxed">{serverError}</p>
        </div>
      )}

      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          value={fields.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className={cn(
            'h-12 w-full rounded-lg border px-3.5 text-[14px] outline-none transition-colors bg-secondary/60 placeholder:text-muted-foreground/40',
            'focus:border-accent focus:ring-2 focus:ring-accent/20 focus:bg-card',
            fieldErrors.email ? 'border-destructive' : 'border-border'
          )}
        />
        {fieldErrors.email && <p className="text-[11px] text-destructive">{fieldErrors.email}</p>}
      </div>

      {/* Password */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={fields.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className={cn(
              'h-12 w-full rounded-lg border px-3.5 pr-10 text-[14px] outline-none transition-colors bg-secondary/60 placeholder:text-muted-foreground/40',
              'focus:border-accent focus:ring-2 focus:ring-accent/20 focus:bg-card',
              fieldErrors.password ? 'border-destructive' : 'border-border'
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {fieldErrors.password && <p className="text-[11px] text-destructive">{fieldErrors.password}</p>}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="h-12 w-full rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 transition-colors mt-1"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            Verifying...
          </span>
        ) : (
          'Sign In'
        )}
      </button>

      
      {/* <div className="relative my-1">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-card px-2 text-muted-foreground">or</span>
        </div>
      </div>

     
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isGoogleLoading}
        className="h-12 w-full flex items-center justify-center gap-2.5 rounded-lg border border-border bg-card text-[13px] font-medium text-foreground hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 transition-colors"
      >
        {isGoogleLoading ? (
          <svg className="h-4 w-4 animate-spin text-muted-foreground" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
        )}
        {isGoogleLoading ? 'Redirecting…' : 'Continue with Google'}
      </button> */}

      {/* Footer links */}
      <div className="flex items-center justify-center gap-2 mt-1">
        <span className="text-[12px] text-muted-foreground">New customer?</span>
        <Link
          to="/register"
          className="text-[12px] font-semibold text-foreground hover:text-accent underline underline-offset-2 transition-colors"
        >
          Register
        </Link>
      </div>
    </form>
  );
}
