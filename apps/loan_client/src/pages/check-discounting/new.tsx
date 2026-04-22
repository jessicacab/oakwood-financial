import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubmitCheckRequest, useMyCheckLimit } from '@/hooks/use-check-discounting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  Ban,
  Upload,
  X,
  CheckCircle2,
  Info,
  ArrowLeft,
} from 'lucide-react';
import type { CheckType } from '@/api/check-discounting.api';

// ─── Helpers ───────────────────────────────────────────────────────────────

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-foreground">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      {hint && <p className="text-[11px] text-muted-foreground -mt-0.5">{hint}</p>}
      {children}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}

const inputCls =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-[13px] placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors';

const selectCls =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors';

// ─── Page ──────────────────────────────────────────────────────────────────

export function NewCheckRequestPage() {
  const navigate = useNavigate();
  const { data: limit } = useMyCheckLimit();
  const { mutate: submit, isPending } = useSubmitCheckRequest();

  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [form, setForm] = useState({
    checkAmount:     '',
    checkDate:       '',
    checkNumber:     '',
    checkType:       'PERSONAL' as CheckType,
    issuerName:      '',
    bankName:        '',
    currency:        'ILS',
    additionalNotes: '',
  });
  const [file, setFile] = useState<File | null>(null);

  const set = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setServerError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    submit(
      {
        checkAmount:     Number(form.checkAmount),
        checkDate:       form.checkDate,
        checkNumber:     form.checkNumber,
        checkType:       form.checkType,
        issuerName:      form.issuerName,
        bankName:        form.bankName,
        currency:        form.currency,
        additionalNotes: form.additionalNotes || undefined,
        file:            file ?? undefined,
        documentType:    'CHECK_SCAN',
      },
      {
        onSuccess: () => setSubmitted(true),
        onError: (err: unknown) => {
          const msg = (err as { message?: string })?.message;
          setServerError(msg ?? 'Something went wrong. Please try again.');
        },
      },
    );
  };

  const currency       = limit?.currency ?? 'ILS';
  const currencySymbol = currency === 'ILS' ? '₪' : currency;
  const enteredAmount  = Number(form.checkAmount) || 0;
  const willExceed     = limit && limit.maxLimit > 0 && enteredAmount > 0
    && (limit.usedAmount + enteredAmount) > limit.maxLimit;

  // ── Success screen ─────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <Card className="py-0 rounded-2xl shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground font-serif">Request Submitted</h3>
          <p className="text-[13px] text-muted-foreground text-center max-w-md leading-relaxed">
            Your check discounting request has been submitted successfully. You can track its status
            in the My Requests section. Our team will review it shortly.
          </p>
          <button
            onClick={() => navigate('/check-discounting')}
            className="mt-4 h-10 px-6 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
          >
            View My Requests
          </button>
        </CardContent>
      </Card>
    );
  }

  // ── Main layout ────────────────────────────────────────────────────────────
  return (
    <div className="grid lg:grid-cols-3 gap-5">

      {/* ── Main form card ── */}
      <Card className="lg:col-span-2 py-0 rounded-2xl shadow-sm">
        <CardHeader className="pb-4 pt-5 px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4 text-muted-foreground" />
            </button>
            <div>
              <CardTitle className="text-sm font-medium text-foreground">Submit Check for Discounting</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Fill in the details below to submit a check request.</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">

          {/* Blocked banner */}
          {limit?.isBlocked && (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-100 mb-5">
              <Ban className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-[12px] font-semibold text-red-700">Account Blocked</p>
                <p className="text-[12px] text-red-600 leading-relaxed">{limit.blockedReason ?? 'Check discounting is currently unavailable on your account. Please contact support.'}</p>
              </div>
            </div>
          )}

          {/* Limit exceeded inline warning */}
          {willExceed && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-100 mb-5">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-[12px] text-amber-700 leading-relaxed">
                This amount ({currencySymbol} {enteredAmount.toLocaleString()}) exceeds your available limit of{' '}
                {currencySymbol} {(limit?.available ?? 0).toLocaleString()}. The request will be submitted for manual review.
              </p>
            </div>
          )}

          {/* Server error */}
          {serverError && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-100 mb-5">
              <Info className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-[12px] text-red-600 leading-relaxed">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Amount + Currency */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <Field label="Check Amount" required>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-[13px] font-medium">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      className={cn(inputCls, 'pl-7')}
                      placeholder="0.00"
                      value={form.checkAmount}
                      onChange={(e) => set('checkAmount', e.target.value)}
                      required
                    />
                  </div>
                </Field>
              </div>
              <Field label="Currency">
                <select
                  className={selectCls}
                  value={form.currency}
                  onChange={(e) => set('currency', e.target.value)}
                >
                  <option value="ILS">ILS</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </Field>
            </div>

            <Separator />

            {/* Check Number + Check Due Date */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Check Number" required>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. 001234"
                  value={form.checkNumber}
                  onChange={(e) => set('checkNumber', e.target.value)}
                  required
                />
              </Field>
              <Field label="Check Due Date" required>
                <input
                  type="date"
                  className={inputCls}
                  value={form.checkDate}
                  onChange={(e) => set('checkDate', e.target.value)}
                  required
                />
              </Field>
            </div>

            {/* Check Type */}
            <Field label="Check Type" required>
              <select
                className={selectCls}
                value={form.checkType}
                onChange={(e) => set('checkType', e.target.value as CheckType)}
              >
                <option value="PERSONAL">Personal</option>
                <option value="BUSINESS">Business</option>
              </select>
            </Field>

            <Separator />

            {/* Issuer + Bank */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Issuer Name" required>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Name on the check"
                  value={form.issuerName}
                  onChange={(e) => set('issuerName', e.target.value)}
                  required
                />
              </Field>
              <Field label="Bank Name" required>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. Bank Hapoalim"
                  value={form.bankName}
                  onChange={(e) => set('bankName', e.target.value)}
                  required
                />
              </Field>
            </div>

            <Separator />

            {/* Additional Notes */}
            <Field label="Additional Notes" hint="Optional — any information that may help our team process the request faster.">
              <textarea
                rows={3}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-[13px] placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors resize-none"
                placeholder="Any additional information…"
                value={form.additionalNotes}
                onChange={(e) => set('additionalNotes', e.target.value)}
              />
            </Field>

            {/* File upload */}
            <Field label="Check Scan" hint="Optional — attach an image or PDF of the check.">
              {file ? (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                  <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="flex-1 text-[13px] text-foreground truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border bg-muted/20 cursor-pointer hover:bg-muted/40 transition-colors">
                  <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-[13px] text-muted-foreground">Click to upload check image or PDF</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              )}
            </Field>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => navigate('/check-discounting')}
                className="flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || (limit?.isBlocked ?? false)}
                className="flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
              >
                {isPending ? (
                  <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
                ) : 'Submit Request'}
              </button>
            </div>

          </form>
        </CardContent>
      </Card>

      {/* ── Sidebar ── */}
      <div className="flex flex-col gap-4">

        {/* Limit snapshot card */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground">Your Limit</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {!limit ? (
              <div className="flex flex-col gap-2 animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Max Limit</span>
                  <span className="font-medium tabular-nums">{currencySymbol} {limit.maxLimit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Used</span>
                  <span className="font-medium tabular-nums text-amber-600">{currencySymbol} {limit.usedAmount.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-foreground">Available</span>
                  <span className={cn('font-semibold tabular-nums', willExceed ? 'text-destructive' : 'text-emerald-600')}>
                    {currencySymbol} {limit.available.toLocaleString()}
                  </span>
                </div>

                {/* Progress bar */}
                {limit.maxLimit > 0 && (
                  <div className="mt-1">
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all', willExceed ? 'bg-destructive' : 'bg-primary')}
                        style={{ width: `${Math.min(100, (limit.usedAmount / limit.maxLimit) * 100)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {((limit.usedAmount / limit.maxLimit) * 100).toFixed(0)}% of limit used
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info card */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground">How It Works</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <ul className="flex flex-col gap-2.5">
              {[
                'Submit the check details and an optional scan.',
                'Our team reviews the request and verifies the check.',
                'Once approved, funds are transferred to your account.',
                'Requests exceeding your limit are reviewed manually.',
              ].map((step) => (
                <li key={step} className="flex items-start gap-2 text-[12px] text-muted-foreground">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  {step}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
