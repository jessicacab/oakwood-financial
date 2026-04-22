import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { OtpForm } from './components/otp-form';
import { Lock, Shield, KeyRound } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

export function TwoFactorChallengePage() {
  const { isAuthenticated, isPending, user } = useAuth();
  const location = useLocation();
  useEffect(() => {

    const sendOtp = async () => {
      if(isPending || isAuthenticated) return;
      await authClient.twoFactor.sendOtp({

      });
    };

    sendOtp();
  }, [])
  // Capture state on first render — location.state gets cleared on re-renders
  const stateRef = useRef(location.state);
  console.log(stateRef.current)
  if (isPending) return null;

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // if (!user?.email) {
  //   return <Navigate to="/login" replace />;
  // }


  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      {/* Top Navigation Bar */}
      <nav className="w-full border-b border-neutral-200 bg-white">
        <div className="flex items-center justify-between px-6 lg:px-10 h-14">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center">
                <img src="/images/oakwood-logo.png" alt="Oakwood Financial" className="h-10 w-auto" />
              </div>
            </div>
            <div className="hidden md:flex items-center gap-1">
              <span className="px-3 py-1 rounded-md bg-indigo-50 text-[11px] font-semibold text-indigo-600">
                Admin Portal
              </span>
              <span className="px-3 py-1 text-[11px] text-neutral-400 cursor-default">
                Loan Management System
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-neutral-50">
              <Lock className="w-3 h-3 text-indigo-600" />
              <span className="text-[10px] font-semibold text-neutral-400 tracking-wide">SSL / TLS 1.3</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content — two-column grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

        {/* Left column — branding panel */}
        <div className="hidden lg:flex flex-col justify-center px-16 xl:px-24 relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-indigo-500/4" />
          <div className="absolute -bottom-24 -right-24 w-[360px] h-[360px] rounded-full bg-indigo-500/3" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-500/2" />

          <div className="relative z-10 max-w-[420px]">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-200 bg-indigo-50 mb-10">
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              <span className="text-[11px] font-semibold text-indigo-600 tracking-[0.08em] uppercase">
                Two-Factor Authentication
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-[42px] leading-[1.08] font-serif tracking-tight text-neutral-700">
              One more
              <br />
              step to stay{' '}
              <span className="italic text-indigo-600">secure</span>
            </h1>
            <p className="text-[14px] leading-[1.8] text-neutral-400 max-w-85 mt-6">
              We sent a verification code to your registered contact. Enter it to complete sign-in.
            </p>

            {/* Security badges */}
            <div className="flex items-center gap-8 mt-10">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-green-100">
                  <Lock className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-neutral-700 tracking-wide">AES-256</p>
                  <p className="text-[11px] text-neutral-400">Encrypted</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50">
                  <KeyRound className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-neutral-700 tracking-wide">2FA</p>
                  <p className="text-[11px] text-neutral-400">Protected</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column — OTP form */}
        <div className="flex items-center justify-center p-8 lg:p-12 bg-[#f8fafc]">
          <div className="w-full max-w-[420px]">
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-8 lg:p-10">
              <div className="mb-8">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50 mb-5">
                  <KeyRound className="w-5 h-5 text-indigo-600" />
                </div>
                <h1 className="text-[28px] font-serif font-semibold tracking-tight text-neutral-900">
                  Enter your code
                </h1>
                <p className="text-[13px] text-neutral-400 mt-1.5">
                  Check your email or authenticator app for the verification code.
                </p>
              </div>
              <OtpForm email={(stateRef.current as { email?: string })?.email} />
            </div>
            <p className="mt-6 text-center text-xs text-neutral-400">
              &copy; {new Date().getFullYear()} Loan Management System
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
