import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { authClient } from '@/lib/auth-client';
import { OtpForm } from './components/otp-form';
import { ShieldCheck } from 'lucide-react';

export function TwoFactorChallengePage() {
  const { isAuthenticated, isPending } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const stateRef = useRef(location.state);

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      navigate('/', { replace: true });
      return;
    }

    const sendOtp = async () => {
      if (isPending || isAuthenticated) return;
      await authClient.twoFactor.sendOtp();
    };

    sendOtp();
  }, []);

  if (isPending && isAuthenticated) return null;

  const email = stateRef.current?.email ?? '';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-neutral-50 via-white to-emerald-50/30 px-4">
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-600/10 mb-3">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
          </div>
          <h1 className="text-[22px] font-semibold text-neutral-800 tracking-tight font-serif">
            Two-Factor Verification
          </h1>
          <p className="text-[13px] text-neutral-400 mt-1 text-center max-w-[280px]">
            Enter the 6-digit code sent to your email address.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
          <OtpForm email={email} />
        </div>
      </div>
    </div>
  );
}
