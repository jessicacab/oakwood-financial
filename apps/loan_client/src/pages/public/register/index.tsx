import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { RegisterForm } from './components/register-form';
import { Lock, Shield, UserPlus } from 'lucide-react';

export function RegisterPage() {
  const { isAuthenticated, isPending } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isPending, navigate]);

  if (isPending && isAuthenticated) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Navigation Bar */}
      <nav className="w-full border-b border-border bg-card">
        <div className="flex items-center justify-between px-6 lg:px-10 h-14">
          <div className="flex items-center gap-6">
            <div className="flex items-center">
              <img src="/oakwood-logo.png" alt="Oakwood Financial" className="h-10 w-auto" />
            </div>
            <div className="hidden md:flex items-center gap-1">
              <span className="px-3 py-1 rounded-md bg-primary/10 text-[11px] font-semibold text-primary">
                Register
              </span>
              <span className="px-3 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-default">
                Customer Portal
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/50">
              <Lock className="w-3 h-3 text-primary" />
              <span className="text-[10px] font-semibold text-muted-foreground tracking-wide">SSL / TLS 1.3</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content — two-column grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

        {/* Left column — branding panel */}
        <div className="hidden lg:flex flex-col justify-center px-16 xl:px-24 relative overflow-hidden">
          <div className="absolute -top-32 -left-32 w-120 h-120 rounded-full bg-primary/3" />
          <div className="absolute -bottom-24 -right-24 w-90 h-90 rounded-full bg-primary/2" />
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-primary/20 via-primary/5 to-transparent" />

          <div className="relative z-10 max-w-105">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 mb-10">
              <UserPlus className="w-3.5 h-3.5 text-primary" />
              <span className="text-[11px] font-semibold text-primary tracking-[0.08em] uppercase">
                New Client Registration
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-[38px] leading-[1.1] font-serif tracking-tight text-foreground/80">
              Start your journey
              <br />
              toward{' '}
              <span className="italic text-accent">financial freedom</span>
            </h1>
            <p className="text-[14px] leading-[1.8] text-muted-foreground max-w-85 mt-6">
              Create your account to apply for loans, track repayments, and manage your finances all in one place.
            </p>

            {/* Security badges */}
            <div className="flex items-start gap-8 mt-10">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#7AB541]/15">
                  <Lock className="w-4 h-4 text-[#7AB541]" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-foreground tracking-wide">AES-256</p>
                  <p className="text-[12px] font-semibold text-foreground/70">Encrypted</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">All data fully encrypted</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#3B7BBF]/10">
                  <Shield className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-foreground tracking-wide">PCI-DSS Level 1</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Banking standard</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column — form */}
        <div className="flex items-center justify-center p-8 lg:p-12 bg-background">
          <div className="w-full max-w-110">
            <div className="bg-card rounded-2xl shadow-lg border border-border p-8 lg:p-10">
              <RegisterForm />
            </div>
            <p className="mt-6 text-center text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Loan Management System
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
