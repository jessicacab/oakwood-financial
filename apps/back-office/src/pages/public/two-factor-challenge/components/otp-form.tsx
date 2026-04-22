import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authClient } from '@/lib/auth-client';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function OtpForm({ email = '' }: { email?: string }) {
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (code.length < 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);

    const { error: verifyError } = await authClient.twoFactor.verifyOtp({
      code,
    });

    setIsLoading(false);

    if (verifyError) {
      setError(verifyError.message ?? 'Invalid or expired code. Please try again.');
      return;
    }

    navigate('/', { replace: true });
  };

  const handleResend = async () => {
    setIsResending(true);
    setError('');
    setResent(false);

    const { error: resendError } = await authClient.twoFactor.sendOtp();

    setIsResending(false);

    if (resendError) {
      setError(resendError.message ?? 'Too many requests. Please wait before requesting a new code.');
      return;
    }

    setResent(true);
    setTimeout(() => setResent(false), 4000);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-100">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-[12px] text-red-600 leading-relaxed">{error}</p>
        </div>
      )}

      {resent && (
        <div className="flex items-center gap-2.5 p-3 rounded-lg bg-green-50 border border-green-100">
          <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center shrink-0">
            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-[12px] text-green-700">A new code has been sent.</p>
        </div>
      )}

      {/* OTP Input */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="otp"
          className="text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em]"
        >
          Verification Code
        </label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
            setError('');
          }}
          placeholder="000000"
          className={cn(
            'h-14 w-full rounded-lg border text-[24px] font-mono text-center tracking-[0.4em] outline-none transition-colors bg-neutral-50/60 placeholder:text-neutral-200 placeholder:tracking-[0.4em]',
            'focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white',
            error ? 'border-red-400' : 'border-neutral-200',
          )}
        />
        {email && (
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Sent to <span className="font-medium text-neutral-600">{email}</span>
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || code.length < 6}
        className="h-12 w-full rounded-lg bg-indigo-600 text-[13px] font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 transition-colors mt-1 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Verifying…
          </>
        ) : (
          <>
            Verify & Continue
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      {/* Resend */}
      <button
        type="button"
        onClick={handleResend}
        disabled={isResending}
        className="text-[12px] text-neutral-400 hover:text-neutral-600 transition-colors text-center disabled:opacity-50"
      >
        {isResending ? (
          <span className="flex items-center justify-center gap-1.5">
            <span className="w-3 h-3 border-2 border-neutral-300 border-t-neutral-500 rounded-full animate-spin" />
            Sending…
          </span>
        ) : (
          <>
            Didn't receive a code?{' '}
            <span className="font-medium text-neutral-700 underline underline-offset-2">Resend</span>
          </>
        )}
      </button>

      {/* Back to login */}
      <div className="pt-4 border-t border-neutral-100">
        <p className="text-[12px] text-neutral-400 text-center">
          Wrong account?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="font-semibold text-neutral-700 hover:text-indigo-600 transition-colors underline underline-offset-2"
          >
            Back to Sign In
          </button>
        </p>
      </div>
    </form>
  );
}
