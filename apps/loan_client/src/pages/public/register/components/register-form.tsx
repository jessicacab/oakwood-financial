import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { z } from 'zod';
import { signUp } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, AlertCircle, ChevronLeft, ArrowRight, CheckCircle2, Phone } from 'lucide-react';

const PasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
  .regex(/[0-9]/, 'Password must contain at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character.');

type Step = 1 | 2 | 3;

export function RegisterForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Step 1 fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Step 2 fields
  const [otpCode, setOtpCode] = useState('');

  // Step 3 fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  function goBack() {
    setError('');
    if (step > 1) {
      setStep((s) => (s - 1) as Step);
    }
  }

  async function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!firstName || !lastName) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!idNumber || idNumber.length < 5) {
      setError('Please enter a valid ID number.');
      return;
    }
    if (!phoneNumber || phoneNumber.length < 9) {
      setError('Please enter a valid phone number.');
      return;
    }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setIsLoading(false);
    setStep(2);
  }

  async function handleStep2(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!otpCode || otpCode.length < 4) {
      setError('Please enter the verification code.');
      return;
    }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setIsLoading(false);
    setStep(3);
  }

  async function handleResendOtp() {
    setIsLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
  }

  async function handleStep3(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const passwordResult = PasswordSchema.safeParse(password);
    if (!passwordResult.success) {
      setError(passwordResult.error.issues[0].message);
      return;
    }
    if (!agreeTerms) {
      setError('You must agree to the Terms of Service.');
      return;
    }
    setIsLoading(true);
    await signUp.email(
      {
        name: `${firstName} ${lastName}`,
        email,
        password,
        firstName,
        lastName,
        idNumber,
        phoneNumber,
      } as Parameters<typeof signUp.email>[0],
      {
        async onSuccess() {
          navigate('/');
        },
        async onError(err) {
          setIsLoading(false);
          setError(err.error.message ?? 'Registration failed. Please try again.');
        },
      }
    );
  }

  const passwordValid = PasswordSchema.safeParse(password).success;
  const canSubmit = !!email && passwordValid && password === confirmPassword && agreeTerms;

  const passwordStrength =
    password.length === 0 ? 0 :
    password.length >= 12 ? 4 :
    password.length >= 8 ? 3 :
    password.length >= 6 ? 2 : 1;

  const strengthColor = (bar: number) => {
    if (bar > passwordStrength) return 'bg-border';
    if (passwordStrength === 4) return 'bg-success';
    if (passwordStrength === 3) return 'bg-accent';
    return 'bg-warning';
  };

  const inputClass = (hasError?: boolean) =>
    cn(
      'h-12 w-full rounded-lg border px-3.5 text-[14px] outline-none transition-colors bg-secondary/60 placeholder:text-muted-foreground/40',
      'focus:border-accent focus:ring-2 focus:ring-accent/20 focus:bg-card',
      hasError ? 'border-destructive' : 'border-border'
    );

  return (
    <div>
      {/* Back button */}
      <button
        type="button"
        onClick={step === 1 ? undefined : goBack}
        className="flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground transition-colors mb-5"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        {step === 1
          ? <Link to="/login" className="text-[12px] text-muted-foreground hover:text-foreground">Back to Sign In</Link>
          : 'Back'
        }
      </button>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {([1, 2, 3] as Step[]).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                'flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-semibold transition-colors',
                step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}
            >
              {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
            </div>
            {s < 3 && (
              <div className={cn('w-8 h-0.5 rounded-full transition-colors', step > s ? 'bg-primary' : 'bg-muted')} />
            )}
          </div>
        ))}
      </div>

      {/* Step titles */}
      <div className="mb-6">
        {step === 1 && (
          <>
            <h1 className="text-[28px] font-serif font-semibold tracking-tight text-foreground">Personal details</h1>
            <p className="text-[13px] text-muted-foreground mt-1.5">Enter your details to verify your identity.</p>
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="text-[28px] font-serif font-semibold tracking-tight text-foreground">Enter verification code</h1>
            <p className="text-[13px] text-muted-foreground mt-1.5">
              We sent a 6-digit code to <span className="font-medium text-foreground">{phoneNumber}</span>
            </p>
          </>
        )}
        {step === 3 && (
          <>
            <h1 className="text-[28px] font-serif font-semibold tracking-tight text-foreground">Complete your profile</h1>
            <p className="text-[13px] text-muted-foreground mt-1.5">
              Fill in your details to open your Oakwood Financial account.
            </p>
          </>
        )}
      </div>

      {/* Step 1 — Personal details */}
      {step === 1 && (
        <form onSubmit={handleStep1} className="flex flex-col gap-5">
          {error && <ErrorBanner message={error} />}

          <div className="flex gap-3">
            <div className="flex-1 flex flex-col gap-1.5">
              <label htmlFor="firstName" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                autoComplete="given-name"
                autoFocus
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="James"
                className={inputClass()}
              />
            </div>
            <div className="flex-1 flex flex-col gap-1.5">
              <label htmlFor="lastName" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mitchell"
                className={inputClass()}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="idNumber" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
              ID Number
            </label>
            <input
              id="idNumber"
              type="text"
              inputMode="numeric"
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
              placeholder="National ID"
              className={inputClass()}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="phoneNumber" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
              Phone Number
            </label>
            <div className="relative">
              <input
                id="phoneNumber"
                type="tel"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="05X-XXX-XXXX"
                className={cn(inputClass(), 'pl-10')}
              />
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="h-12 w-full rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 transition-colors mt-1"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Sending code...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Send Verification Code
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </button>
        </form>
      )}

      {/* Step 2 — OTP */}
      {step === 2 && (
        <form onSubmit={handleStep2} className="flex flex-col gap-5">
          {error && <ErrorBanner message={error} />}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="otpCode" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
              Verification Code
            </label>
            <input
              id="otpCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit code"
              className="h-14 w-full rounded-lg border border-border px-3.5 text-[20px] text-center font-mono tracking-[0.3em] outline-none transition-colors bg-secondary/60 placeholder:text-muted-foreground/40 placeholder:tracking-normal placeholder:text-[14px] focus:border-accent focus:ring-2 focus:ring-accent/20 focus:bg-card"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || otpCode.length < 4}
            className="h-12 w-full rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 transition-colors mt-1"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Verifying...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Verify & Continue
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleResendOtp}
            disabled={isLoading}
            className="text-[12px] text-muted-foreground hover:text-foreground transition-colors text-center"
          >
            Didn't receive the code?{' '}
            <span className="font-medium underline underline-offset-2">Resend</span>
          </button>
        </form>
      )}

      {/* Step 3 — Account details */}
      {step === 3 && (
        <form onSubmit={handleStep3} className="flex flex-col gap-5">
          {error && <ErrorBanner message={error} />}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className={inputClass()}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className={cn(inputClass(), 'pr-10')}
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
            {password.length > 0 && (
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4].map((bar) => (
                  <div key={bar} className={cn('h-1 flex-1 rounded-full transition-colors', strengthColor(bar))} />
                ))}
              </div>
            )}
            {password.length > 0 && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
                {[
                  { label: 'At least 8 characters',  met: password.length >= 8 },
                  { label: 'One uppercase letter',    met: /[A-Z]/.test(password) },
                  { label: 'One lowercase letter',    met: /[a-z]/.test(password) },
                  { label: 'One number',              met: /[0-9]/.test(password) },
                  { label: 'One special character',   met: /[^A-Za-z0-9]/.test(password) },
                ].map(({ label, met }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <CheckCircle2 className={cn('w-3 h-3 shrink-0 transition-colors', met ? 'text-emerald-500' : 'text-muted-foreground/40')} />
                    <span className={cn('text-[11px] transition-colors', met ? 'text-foreground' : 'text-muted-foreground/60')}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirmPassword" className="text-[11px] font-semibold text-foreground uppercase tracking-[0.06em]">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className={cn(inputClass(), 'pr-10')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <input
              id="terms"
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-border accent-primary cursor-pointer"
            />
            <label htmlFor="terms" className="text-[12px] text-muted-foreground font-normal leading-relaxed cursor-pointer">
              I agree to Oakwood Financial's{' '}
              <span className="text-foreground font-medium underline underline-offset-2">Terms of Service</span>
              {' '}and{' '}
              <span className="text-foreground font-medium underline underline-offset-2">Privacy Policy</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !canSubmit}
            className="h-12 w-full rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 transition-colors mt-1"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Creating account...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Create Account
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </button>
        </form>
      )}

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-border">
        <p className="text-[12px] text-muted-foreground text-center">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-foreground font-semibold hover:text-accent transition-colors underline underline-offset-2"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 p-3 rounded-md bg-destructive/5 border border-destructive/10">
      <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
      <p className="text-[12px] text-destructive leading-relaxed">{message}</p>
    </div>
  );
}
