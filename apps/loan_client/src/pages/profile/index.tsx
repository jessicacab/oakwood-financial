import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { authClient } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Mail,
  Phone,
  Calendar,
  Shield,
  Edit3,
  Lock,
  Download,
  Briefcase,
  CreditCard,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function InfoField({ label, value, mono }: { label: string; value: string | null | undefined; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">{label}</p>
      <p className={`text-[13px] font-medium text-foreground ${mono ? 'tabular-nums' : ''}`}>
        {value ?? '—'}
      </p>
    </div>
  );
}

// ─── Change Password Modal ──────────────────────────────────────────────────

function PasswordInput({
  id, label, value, onChange, show, onToggle, placeholder,
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; show: boolean;
  onToggle: () => void; placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? '••••••••'}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 pr-10 text-[13px] outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary focus:ring-2 focus:ring-primary/10"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!current) return 'Current password is required.';
    if (next.length < 8) return 'New password must be at least 8 characters.';
    if (next !== confirm) return 'New passwords do not match.';
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);

    try {
      const { error } = await authClient.changePassword({
        newPassword: next,
        currentPassword: current,
        revokeOtherSessions: true,
      });
      if (error) {
        setError(error.message ?? 'Failed to change password. Please try again.');
      } else {
        setSuccess(true);
      }
    } catch {
      setError('Failed to change password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-card border border-border shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div>
            <h3 className="text-[15px] font-semibold text-foreground font-serif">Change Password</h3>
            <p className="text-[12px] text-muted-foreground mt-0.5">Enter your current and new password.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <Lock className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-[14px] font-semibold text-foreground">Password updated!</p>
              <p className="text-[12px] text-muted-foreground">Your password has been changed successfully.</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 h-9 px-6 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <PasswordInput
                id="current-password"
                label="Current Password"
                value={current}
                onChange={setCurrent}
                show={showCurrent}
                onToggle={() => setShowCurrent((v) => !v)}
              />
              <PasswordInput
                id="new-password"
                label="New Password"
                value={next}
                onChange={setNext}
                show={showNext}
                onToggle={() => setShowNext((v) => !v)}
                placeholder="Min 8 characters"
              />
              <PasswordInput
                id="confirm-password"
                label="Confirm New Password"
                value={confirm}
                onChange={setConfirm}
                show={showConfirm}
                onToggle={() => setShowConfirm((v) => !v)}
              />

              {/* Password strength hint */}
              {next.length > 0 && (
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1 flex-1 rounded-full transition-colors',
                        next.length >= i * 3
                          ? next.length >= 12 ? 'bg-emerald-500'
                            : next.length >= 8 ? 'bg-amber-400'
                              : 'bg-red-400'
                          : 'bg-muted',
                      )}
                    />
                  ))}
                  <span className="text-[10px] text-muted-foreground ml-1 self-center">
                    {next.length >= 12 ? 'Strong' : next.length >= 8 ? 'Good' : 'Weak'}
                  </span>
                </div>
              )}

              {error && (
                <p className="text-[12px] text-destructive">{error}</p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-10 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Updating…
                    </span>
                  ) : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}


// ─── Two-Factor Auth Modal ──────────────────────────────────────────────────

function TwoFactorModal({ enabled, onClose, onSuccess }: { enabled: boolean; onClose: () => void; onSuccess: () => void }) {
  const [success, setSuccess]           = useState(false);
  const [password, setPassword]         = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]               = useState('');
  const [loading, setLoading]           = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) { setError('Password is required.'); return; }
    setError('');
    setLoading(true);
    try {
      if (enabled) {
        const { data,error } = await authClient.twoFactor.disable({ password });
        console.log({ data, error })
        if (error) { setError(error.message ?? 'Failed to disable 2FA.'); return; }
      } else {
        const { data,error } = await authClient.twoFactor.enable({ password });
        console.log({ data, error },"not")
        if (error) { setError(error.message ?? 'Failed to enable 2FA.'); return; }
      }
      onSuccess();
      setSuccess(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-card border border-border shadow-xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div>
            <h3 className="text-[15px] font-semibold text-foreground font-serif">
              {enabled ? 'Disable Two-Factor Auth' : 'Enable Two-Factor Auth'}
            </h3>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              {enabled ? 'Enter your password to turn off 2FA.' : 'An OTP will be sent to your email each time you sign in.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <div className={cn(
                'w-12 h-12 rounded-full border flex items-center justify-center',
                enabled ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200',
              )}>
                <Shield className={cn('w-5 h-5', enabled ? 'text-amber-600' : 'text-emerald-600')} />
              </div>
              <p className="text-[14px] font-semibold text-foreground">
                {enabled ? '2FA Disabled' : '2FA Enabled'}
              </p>
              <p className="text-[12px] text-muted-foreground">
                {enabled
                  ? 'Two-factor authentication has been turned off.'
                  : 'You will now receive an OTP via email when signing in.'}
              </p>
              <button type="button" onClick={onClose} className="mt-2 h-9 px-6 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors">
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <PasswordInput
                id="2fa-password"
                label="Current Password"
                value={password}
                onChange={setPassword}
                show={showPassword}
                onToggle={() => setShowPassword((v) => !v)}
              />

              {error && <p className="text-[12px] text-destructive">{error}</p>}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={onClose} className="flex-1 h-10 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    'flex-1 h-10 rounded-lg text-[13px] font-medium disabled:opacity-50 transition-colors',
                    enabled
                      ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90',
                  )}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {enabled ? 'Disabling…' : 'Enabling…'}
                    </span>
                  ) : enabled ? 'Disable 2FA' : 'Enable 2FA'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export function ProfilePage() {
  const { user, refetch } = useAuth();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  console.log(user)
  if (!user) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-sm text-muted-foreground">Loading profile…</p>
      </div>
    );
  }

  const firstName = (user as { firstName?: string }).firstName ?? user.name?.split(' ')[0] ?? '';
  const lastName = (user as { lastName?: string }).lastName ?? user.name?.split(' ').slice(1).join(' ') ?? '';
  const idNumber = (user as { idNumber?: string | null }).idNumber;
  const phoneNumber = (user as { phoneNumber?: string | null }).phoneNumber;
  const twoFactorEnabled = (user as { twoFactorEnabled?: boolean }).twoFactorEnabled ?? false;

  const initials = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase() || user.email[0].toUpperCase();

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <div className="grid lg:grid-cols-3 gap-5">

        {/* ── Profile card ── */}
        <Card className="lg:row-span-2 py-0 rounded-2xl shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 pt-8 px-6 pb-6">
            <Avatar className="w-16 h-16 border border-border">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="text-center">
              <h3 className="text-base font-semibold text-foreground font-serif">
                {firstName} {lastName}
              </h3>
              <p className="text-[12px] text-muted-foreground font-mono mt-0.5">
                {user.id.slice(0, 8).toUpperCase()}
              </p>
              <Badge className="mt-2 bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-[10px] font-medium">
                {user.emailVerified ? 'Verified Member' : 'Unverified'}
              </Badge>
            </div>

            <Separator />

            <div className="w-full flex flex-col gap-3">
              {[
                { icon: Mail, value: user.email },
                { icon: Phone, value: phoneNumber ?? 'Not provided' },
                { icon: CreditCard, value: idNumber ? `ID: ${idNumber}` : 'No ID on file' },
                { icon: Calendar, value: `Member since ${memberSince}` },
              ].map(({ icon: Icon, value }) => (
                <div key={value} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span className="text-[13px] text-foreground leading-relaxed">{value}</span>
                </div>
              ))}
            </div>

            <Separator />

            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 h-9 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Profile
            </button>
          </CardContent>
        </Card>

        {/* ── Financial Overview ── */}
        <Card className="lg:col-span-2 py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-4 pt-5 px-5">
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Account Information
            </CardTitle>
            <CardDescription className="text-xs">Your personal and account details</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <InfoField label="Full Name" value={`${firstName} ${lastName}`} />
              <InfoField label="Email Address" value={user.email} />
              <InfoField label="Phone Number" value={phoneNumber} mono />
              <InfoField label="Customer ID" value={idNumber} mono />
              <InfoField
                label="Member Since"
                value={new Date(user.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              />
            </div>
          </CardContent>
        </Card>

        {/* ── Account Security ── */}
        <Card className="lg:col-span-2 py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-4 pt-5 px-5">
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              <Shield className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              Account Security
            </CardTitle>
            <CardDescription className="text-xs">Manage your security settings</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                {
                  icon: Lock,
                  title: 'Change Password',
                  sub: 'Update your password',
                  subColor: 'text-muted-foreground',
                },
                {
                  icon: Shield,
                  title: 'Two-Factor Auth',
                  sub: twoFactorEnabled ? 'Enabled' : 'Disabled',
                  subColor: twoFactorEnabled ? 'text-emerald-600' : 'text-amber-600',
                },
                {
                  icon: Download,
                  title: 'Download Data',
                  sub: 'Export your records',
                  subColor: 'text-muted-foreground',
                },
              ].map(({ icon: Icon, title, sub, subColor }) => (
                <button
                  key={title}
                  type="button"
                  onClick={
                  title === 'Change Password' ? () => setShowChangePassword(true)
                  : title === 'Two-Factor Auth' ? () => setShowTwoFactor(true)
                  : undefined
                }
                  className="flex items-center justify-start gap-3 h-auto py-3 px-4 rounded-lg border border-border bg-background hover:bg-muted text-left transition-colors"
                >
                  <Icon className="w-4 h-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{title}</p>
                    <p className={`text-[11px] ${subColor}`}>{sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>

      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      )}
      {showTwoFactor && (
        <TwoFactorModal enabled={twoFactorEnabled} onClose={() => setShowTwoFactor(false)} onSuccess={refetch} />
      )}
    </>
  );
}
