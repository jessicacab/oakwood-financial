import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { authClient, signIn } from '@/lib/auth-client';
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    await authClient.signIn.social({ provider: 'google' });
    setIsGoogleLoading(false);
  };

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

    await signIn.email({
      email: result.data.email,
      password: result.data.password,
    },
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
            return;
          }
        }
      }
    );

  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {/* Server error */}
      {serverError && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-100">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-[12px] text-red-600 leading-relaxed">{serverError}</p>
        </div>
      )}

      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em]"
        >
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
          placeholder="admin@example.com"
          className={cn(
            'h-12 w-full rounded-lg border px-3.5 text-[14px] outline-none transition-colors bg-neutral-50/60 placeholder:text-neutral-300',
            'focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white',
            fieldErrors.email ? 'border-red-400' : 'border-neutral-200',
          )}
        />
        {fieldErrors.email && (
          <p className="text-[11px] text-red-500">{fieldErrors.email}</p>
        )}
      </div>

      {/* Password */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em]"
        >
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
            placeholder="••••••••"
            className={cn(
              'h-12 w-full rounded-lg border px-3.5 pr-10 text-[14px] outline-none transition-colors bg-neutral-50/60 placeholder:text-neutral-300',
              'focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white',
              fieldErrors.password ? 'border-red-400' : 'border-neutral-200',
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {fieldErrors.password && (
          <p className="text-[11px] text-red-500">{fieldErrors.password}</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="h-12 w-full rounded-lg bg-indigo-600 text-[13px] font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 transition-colors mt-1"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Signing in…
          </span>
        ) : (
          'Sign In'
        )}
      </button>


    </form>
  );
}
