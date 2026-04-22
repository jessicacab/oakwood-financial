import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useLoanProducts, useLoanProductTerms } from '@/hooks/use-loan-products';
import { useCreateLoanApplication } from '@/hooks/use-loan-applications';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  FileText,
  Target,
  ClipboardCheck,
  Info,
  Upload,
  Paperclip,
  Trash2,
} from 'lucide-react';
import type { LoanProduct } from '@/api/loan-products.api';

// ─── Schema ────────────────────────────────────────────────────────────────

const ApplySchema = z.object({
  productId:       z.string().min(1, 'Please select a loan product'),
  termId:          z.string().min(1, 'Please select a loan term'),
  requestedAmount: z.number({ error: 'Enter a valid amount' }).positive(),
  declaredIncome:  z.number({ error: 'Enter a valid income' }).positive().optional(),
  purpose:         z.string().optional(),
});

type ApplyFields = {
  productId: string;
  termId: string;
  requestedAmount: string;
  declaredIncome: string;
  purpose: string;
  notes: string;
};

type FieldErrors = Partial<Record<keyof ApplyFields, string>>;

// ─── Steps ─────────────────────────────────────────────────────────────────

const STEPS = [
  { label: 'Loan Details',    icon: FileText },
  { label: 'Purpose',         icon: Target },
  { label: 'Documents',       icon: Paperclip },
  { label: 'Review & Submit', icon: ClipboardCheck },
];

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  ID:               'ID Document',
  PROOF_OF_ADDRESS: 'Proof of Address',
  BANK_STATEMENT:   'Bank Statement',
  CONTRACT:         'Contract',
  OTHER:            'Other',
};

// ─── Helpers ───────────────────────────────────────────────────────────────

function calcSpitzer(principal: number, annualRate: number, termMonths: number) {
  const r = annualRate / 12; // convert annual decimal to monthly decimal
  if (principal <= 0 || termMonths <= 0 || annualRate < 0) return null;
  const monthly = r === 0
    ? principal / termMonths
    : (principal * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1);
  const totalRepayment  = monthly * termMonths;
  const totalInterest   = totalRepayment - principal;
  const schedule: { month: number; principal: number; interest: number; balance: number }[] = [];
  let balance = principal;
  for (let m = 1; m <= termMonths; m++) {
    const interest  = balance * r;
    const princ     = monthly - interest;
    balance = Math.max(0, balance - princ);
    schedule.push({ month: m, principal: princ, interest, balance });
  }
  return { monthly, totalRepayment, totalInterest, schedule };
}

const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─── Page ──────────────────────────────────────────────────────────────────

export function NewApplicationPage() {
  const navigate = useNavigate();
  const { data: products = [], isLoading: productsLoading } = useLoanProducts();
  const { mutateAsync: createApplication, isPending } = useCreateLoanApplication();

  const [step, setStep]               = useState(0);
  const [submitted, setSubmitted]     = useState(false);
  const [acceptedTerms, setAccepted]  = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [documents, setDocuments]     = useState<{ file: File; documentType: string }[]>([]);
  const [pendingDocType, setPendingDocType] = useState('ID');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fields, setFields] = useState<ApplyFields>({
    productId: '', termId: '', requestedAmount: '', declaredIncome: '', purpose: '', notes: '',
  });

  const { data: productTerms = [], isLoading: termsLoading } = useLoanProductTerms(fields.productId);

  const activeProducts = products.filter((p) => p.isActive);
  const selectedProduct: LoanProduct | undefined = activeProducts.find((p) => p.id === fields.productId);
  const activeTerms    = productTerms.filter((t) => t.isActive);
  const selectedTerm   = activeTerms.find((t) => t.id === fields.termId);

  const amountValue = parseFloat(fields.requestedAmount);
  const productMin  = selectedProduct ? parseFloat(selectedProduct.minAmount) : null;
  const productMax  = selectedProduct ? parseFloat(selectedProduct.maxAmount) : null;
  const amountInRange = selectedProduct && fields.requestedAmount !== ''
    ? !isNaN(amountValue) && productMin !== null && productMax !== null && amountValue >= productMin && amountValue <= productMax
    : true;

  useEffect(() => {
    setFields((prev) => ({ ...prev, termId: '', requestedAmount: '' }));
    setFieldErrors({});
  }, [fields.productId]);

  const calc = useMemo(() => {
    const amount = parseFloat(fields.requestedAmount);
    if (!selectedTerm || !selectedProduct || isNaN(amount) || amount <= 0) return null;
    return calcSpitzer(
      amount,
      parseFloat(selectedTerm.interestRate),
      selectedTerm.termMonths,
    );
  }, [fields.requestedAmount, selectedTerm, selectedProduct]);

  const schedulePreview = calc
    ? calc.schedule.length <= 6
      ? calc.schedule
      : [...calc.schedule.slice(0, 3), null, calc.schedule[calc.schedule.length - 1]]
    : [];

  const canStep1 = !!fields.productId && !!fields.termId && !!fields.requestedAmount && amountInRange;
  const canStep2 = fields.purpose.length >= 10;

  function set(name: keyof ApplyFields, value: string) {
    setFields((p) => ({ ...p, [name]: value }));
    setFieldErrors((p) => ({ ...p, [name]: undefined }));
    setServerError('');
  }

  async function handleSubmit() {
    if (!amountInRange && selectedProduct) {
      setFieldErrors((p) => ({
        ...p,
        requestedAmount: `Amount must be between ₪ ${productMin!.toLocaleString()} and ₪ ${productMax!.toLocaleString()}`,
      }));
      return;
    }

    const result = ApplySchema.safeParse({
      productId:       fields.productId,
      termId:          fields.termId,
      requestedAmount: fields.requestedAmount === '' ? undefined : parseFloat(fields.requestedAmount),
      declaredIncome:  fields.declaredIncome === '' ? undefined : parseFloat(fields.declaredIncome),
      purpose:         fields.purpose || undefined,
    });
    if (!result.success) {
      const errs: FieldErrors = {};
      for (const issue of result.error.issues) errs[issue.path[0] as keyof ApplyFields] = issue.message;
      setFieldErrors(errs);
      return;
    }
    try {
      setServerError('');
      await createApplication({ ...result.data, documents });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setServerError(msg ?? 'Failed to submit application. Please try again.');
    }
  }

  // ── Success screen ───────────────────────────────────────────────────────
  if (submitted) {
    return (
      <Card className="max-w-2xl mx-auto py-0 rounded-2xl shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground font-serif">Application Submitted</h3>
          <p className="text-[13px] text-muted-foreground text-center max-w-md leading-relaxed">
            Your loan application has been successfully submitted. You can track the status in the
            Application Status section. Our team will review your application within 2–3 business days.
          </p>
          <button
            onClick={() => navigate('/my-applications')}
            className="mt-4 h-10 px-6 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
          >
            View My Applications
          </button>
        </CardContent>
      </Card>
    );
  }

  // ── Main layout ──────────────────────────────────────────────────────────
  return (
    <div className="grid lg:grid-cols-3 gap-5">

      {/* ── Main form card ── */}
      <Card className="lg:col-span-2 py-0 rounded-2xl shadow-sm">
        <CardHeader className="pb-4 pt-5 px-5">
          <CardTitle className="text-sm font-medium text-foreground">New Loan Application</CardTitle>
          <p className="text-xs text-muted-foreground">Complete the steps below to submit a loan request.</p>
        </CardHeader>
        <CardContent className="px-5 pb-5">

          {/* Stepper */}
          <div className="flex items-center gap-0 mb-8">
            {STEPS.map((s, i) => {
              const StepIcon   = s.icon;
              const isActive   = i === step;
              const isComplete = i < step;
              return (
                <div key={s.label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-2.5">
                    <div className={cn(
                      'flex items-center justify-center w-9 h-9 rounded-full border-2 transition-all duration-200',
                      isComplete ? 'bg-primary border-primary'
                        : isActive ? 'border-accent bg-accent/10'
                        : 'border-border bg-muted',
                    )}>
                      {isComplete
                        ? <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                        : <StepIcon className={cn('w-4 h-4', isActive ? 'text-accent' : 'text-muted-foreground')} strokeWidth={1.5} />
                      }
                    </div>
                    <div className="hidden sm:block">
                      <p className={cn('text-[11px] uppercase tracking-[0.06em] font-semibold', isActive || isComplete ? 'text-foreground' : 'text-muted-foreground')}>
                        Step {i + 1}
                      </p>
                      <p className={cn('text-[12px]', isActive ? 'text-foreground font-medium' : 'text-muted-foreground')}>
                        {s.label}
                      </p>
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={cn('flex-1 h-px mx-4', isComplete ? 'bg-primary' : 'bg-border')} />
                  )}
                </div>
              );
            })}
          </div>

          {serverError && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-100 mb-5">
              <Info className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-[12px] text-red-600 leading-relaxed">{serverError}</p>
            </div>
          )}

          {/* ── Step 1: Loan Details ── */}
          {step === 0 && (
            <div className="flex flex-col gap-5">

              {/* Product cards */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-foreground">Loan Product *</label>
                {productsLoading ? (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[1,2,3,4].map((i) => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {activeProducts.map((product) => {
                      const isSelected = fields.productId === product.id;
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => set('productId', product.id)}
                          className={cn(
                            'relative text-left rounded-xl border-2 p-4 transition-all duration-150',
                            isSelected
                              ? 'border-primary bg-primary/5 shadow-sm'
                              : 'border-border bg-muted/30 hover:border-primary/40 hover:bg-muted/60',
                          )}
                        >
                          {isSelected && (
                            <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-primary" />
                          )}
                          <p className="text-[13px] font-semibold text-foreground pr-6">
                            {product.name.includes(' - ')
                              ? <>
                                  {product.name.split(' - ')[0]}
                                  <span className="mx-0.5 text-muted-foreground/40" style={{ fontSize: '8px', fontWeight: 100 }}>-</span>
                                  {product.name.split(' - ').slice(1).join(' - ')}
                                </>
                              : product.name}
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                            <span className="text-[11px] text-muted-foreground">
                              ₪ {parseFloat(product.minAmount).toLocaleString()}–{parseFloat(product.maxAmount).toLocaleString()}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {fieldErrors.productId && <p className="text-[11px] text-destructive">{fieldErrors.productId}</p>}
              </div>

              {/* Amount + Term */}
              <div className={cn('grid sm:grid-cols-2 gap-4 transition-opacity', !selectedProduct && 'opacity-40 pointer-events-none')}>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="requestedAmount" className="text-[13px] font-medium text-foreground">
                    Loan Amount (₪) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">₪</span>
                    <input
                      id="requestedAmount"
                      type="number"
                      min={selectedProduct ? parseFloat(selectedProduct.minAmount) : 0}
                      max={selectedProduct ? parseFloat(selectedProduct.maxAmount) : undefined}
                      step="100"
                      value={fields.requestedAmount}
                      onChange={(e) => set('requestedAmount', e.target.value)}
                      placeholder={selectedProduct
                        ? `${parseFloat(selectedProduct.minAmount).toLocaleString()} – ${parseFloat(selectedProduct.maxAmount).toLocaleString()}`
                        : 'Select a product first'}
                      className={cn(
                        'h-10 w-full rounded-lg border pl-9 pr-3 text-[13px] outline-none transition-colors bg-background placeholder:text-muted-foreground/50',
                        'focus:border-primary focus:ring-2 focus:ring-primary/10',
                        fieldErrors.requestedAmount ? 'border-destructive' : 'border-border',
                      )}
                    />
                  </div>
                  {selectedProduct && (
                    <p className="text-[10px] text-muted-foreground">
                      Min ₪ {parseFloat(selectedProduct.minAmount).toLocaleString()} · Max ₪ {parseFloat(selectedProduct.maxAmount).toLocaleString()}
                    </p>
                  )}
                  {!amountInRange && fields.requestedAmount !== '' && selectedProduct && (
                    <p className="text-[11px] text-destructive">
                      Amount must be between ₪ {productMin!.toLocaleString()} and ₪ {productMax!.toLocaleString()}
                    </p>
                  )}
                  {fieldErrors.requestedAmount && <p className="text-[11px] text-destructive">{fieldErrors.requestedAmount}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="termId" className="text-[13px] font-medium text-foreground">Loan Term *</label>
                  <select
                    id="termId"
                    value={fields.termId}
                    onChange={(e) => set('termId', e.target.value)}
                    disabled={!selectedProduct}
                    className={cn(
                      'h-10 w-full rounded-lg border px-3 text-[13px] outline-none transition-colors bg-background',
                      'focus:border-primary focus:ring-2 focus:ring-primary/10',
                      fieldErrors.termId ? 'border-destructive' : 'border-border',
                    )}
                  >
                    <option value="">{termsLoading && fields.productId ? 'Loading…' : 'Select term…'}</option>
                    {activeTerms.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.termMonths} months — {(parseFloat(t.interestRate) * 100).toFixed(2)}% / yr
                      </option>
                    ))}
                  </select>
                  {fieldErrors.termId && <p className="text-[11px] text-destructive">{fieldErrors.termId}</p>}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={!canStep1}
                  className="flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2: Purpose ── */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="purpose" className="text-[13px] font-medium text-foreground">Loan Purpose *</label>
                <p className="text-[11px] text-muted-foreground">
                  Provide a detailed description of how you intend to use the loan funds. Minimum 10 characters.
                </p>
                <textarea
                  id="purpose"
                  rows={4}
                  value={fields.purpose}
                  onChange={(e) => set('purpose', e.target.value)}
                  placeholder="Briefly describe the purpose of this loan…"
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-[13px] outline-none transition-colors bg-background placeholder:text-muted-foreground/50 focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none"
                />
                <p className={cn('text-[11px] text-right', fields.purpose.length >= 10 ? 'text-muted-foreground' : 'text-destructive')}>
                  {fields.purpose.length} / 10 min characters
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="declaredIncome" className="text-[13px] font-medium text-foreground">Monthly Income (₪)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">₪</span>
                  <input
                    id="declaredIncome"
                    type="number"
                    min="0"
                    value={fields.declaredIncome}
                    onChange={(e) => set('declaredIncome', e.target.value)}
                    placeholder="e.g. 3,000"
                    className="h-10 w-full rounded-lg border border-border pl-9 pr-3 text-[13px] outline-none transition-colors bg-background placeholder:text-muted-foreground/50 focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="notes" className="text-[13px] font-medium text-foreground">Additional Notes</label>
                <textarea
                  id="notes"
                  rows={3}
                  value={fields.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  placeholder="Any additional information that may support your application (optional)"
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-[13px] outline-none transition-colors bg-background placeholder:text-muted-foreground/50 focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none"
                />
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(0)} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={() => setStep(2)} disabled={!canStep2} className="flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors">
                  Continue <ArrowRight className="w-4 h-4" />
                </button>

              </div>
            </div>
          )}

          {/* ── Step 3: Documents ── */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <div>
                <p className="text-[13px] font-medium text-foreground">Supporting Documents</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Attach documents to support your application. This step is optional but may speed up review.
                </p>
              </div>

              {/* Uploaded list */}
              {documents.length > 0 && (
                <div className="flex flex-col gap-2">
                  {documents.map((doc, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium text-foreground truncate">{doc.file.name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {DOCUMENT_TYPE_LABELS[doc.documentType] ?? doc.documentType}
                            {' · '}{(doc.file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDocuments((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add document */}
              <div className="rounded-lg border border-dashed border-border bg-muted/20 p-4 flex flex-col gap-3">
                <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-medium">Add Document</p>
                <select
                  value={pendingDocType}
                  onChange={(e) => setPendingDocType(e.target.value)}
                  className="h-9 rounded-lg border border-border bg-background px-3 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="app-doc-input"
                    className="sr-only"
                    accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.doc,.docx,.xls,.xlsx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setDocuments((prev) => [...prev, { file, documentType: pendingDocType }]);
                      e.target.value = '';
                    }}
                  />
                  <label
                    htmlFor="app-doc-input"
                    className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-background text-[12px] text-muted-foreground hover:bg-muted cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Choose File
                  </label>
                  <span className="text-[12px] text-muted-foreground">
                    {documents.length === 0 ? 'No files added yet' : `${documents.length} file${documents.length > 1 ? 's' : ''} added`}
                  </span>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors">
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 4: Review & Submit ── */}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              {/* Summary */}
              <div className="rounded-lg border border-border bg-muted/30 p-5">
                <h4 className="text-[13px] font-semibold text-foreground uppercase tracking-[0.04em] mb-4">Application Summary</h4>
                <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                  <SummaryField label="Loan Product" value={selectedProduct?.name ?? '—'} />
                  <SummaryField label="Loan Amount" value={fields.requestedAmount ? `₪ ${parseFloat(fields.requestedAmount).toLocaleString()}` : '—'} />
                  <SummaryField label="Term" value={selectedTerm ? `${selectedTerm.termMonths} months` : '—'} />
                  <SummaryField label="Est. Monthly Payment" value={calc ? `₪ ${fmt(calc.monthly)}` : '—'} />
                  <SummaryField label="Total Cost" value={calc ? `₪ ${fmt(calc.totalRepayment)}` : '—'} />
                </div>
                <Separator className="my-4" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium">Purpose</p>
                  <p className="text-[13px] text-foreground mt-1 leading-relaxed">{fields.purpose}</p>
                </div>
                {fields.notes && (
                  <div className="mt-3">
                    <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium">Additional Notes</p>
                    <p className="text-[13px] text-foreground mt-1 leading-relaxed">{fields.notes}</p>
                  </div>
                )}
                {documents.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium">Documents</p>
                    <div className="flex flex-col gap-1 mt-1">
                      {documents.map((doc, i) => (
                        <p key={i} className="text-[12px] text-foreground">
                          {DOCUMENT_TYPE_LABELS[doc.documentType] ?? doc.documentType} — {doc.file.name}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Disclaimer */}
              <div className="flex items-start gap-3 p-4 rounded-md bg-muted border border-border">
                <Info className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  By submitting this application, you authorize Oakwood Financial to perform a credit check
                  and verify your employment and income information. Your personal data will be handled in
                  accordance with our privacy policy.
                </p>
              </div>

              {/* Terms checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-border accent-primary"
                />
                <span className="text-[12px] text-muted-foreground leading-relaxed">
                  I have read and accept the{' '}
                  <span className="text-foreground underline underline-offset-2">Terms and Conditions</span>,{' '}
                  <span className="text-foreground underline underline-offset-2">Privacy Policy</span>, and
                  authorize Oakwood Financial to process this application.
                </span>
              </label>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!acceptedTerms || isPending}
                  className="flex items-center gap-2 h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
                >
                  {isPending ? (
                    <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
                  ) : 'Submit Application'}
                </button>
              </div>
            </div>
          )}

        </CardContent>
      </Card>

      {/* ── Sidebar ── */}
      <div className="flex flex-col gap-4">

        {/* Quick Estimate */}
        <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground">Quick Estimate</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {!calc ? (
              <p className="text-[13px] text-muted-foreground">
                Select a product, term, and enter an amount to see your estimated monthly payment.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Loan Amount</span>
                  <span className="font-medium tabular-nums">₪ {parseFloat(fields.requestedAmount).toLocaleString()}</span>
                </div>
                {/* <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Interest Rate</span>
                  <span className="font-medium tabular-nums">
                    {selectedTerm ? `${(parseFloat(selectedTerm.interestRate) * 100 * 12).toFixed(2)}% / yr` : '—'}
                  </span>
                </div> */}
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Term</span>
                  <span className="font-medium tabular-nums">{selectedTerm?.termMonths} months</span>
                </div>
                <Separator />
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-foreground">Est. Monthly</span>
                  <span className="font-semibold text-foreground tabular-nums">₪ {fmt(calc.monthly)}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Total Interest</span>
                  <span className="tabular-nums text-amber-600">₪ {fmt(calc.totalInterest)}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-foreground">Total Cost</span>
                  <span className="font-semibold text-foreground tabular-nums">₪ {fmt(calc.totalRepayment)}</span>
                </div>

                {/* Principal vs Interest bar */}
                <div className="mt-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-[10px] text-muted-foreground">Principal</span>
                    <span className="text-[10px] text-muted-foreground">Interest</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-muted flex">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${(parseFloat(fields.requestedAmount) / calc.totalRepayment) * 100}%` }}
                    />
                    <div className="h-full bg-amber-400 flex-1" />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-primary font-medium">
                      {((parseFloat(fields.requestedAmount) / calc.totalRepayment) * 100).toFixed(0)}%
                    </span>
                    <span className="text-[10px] text-amber-500 font-medium">
                      {((calc.totalInterest / calc.totalRepayment) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Schedule preview */}
                {schedulePreview.length > 0 && (
                  <div className="mt-1">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Schedule Preview</p>
                    <table className="w-full">
                      <thead>
                        <tr>
                          {['Mo', 'Principal', 'Interest', 'Balance'].map((h, i) => (
                            <th key={h} className={cn('text-[10px] text-muted-foreground font-medium pb-1.5', i === 0 ? 'text-left' : 'text-right')}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {schedulePreview.map((row, i) =>
                          row === null ? (
                            <tr key={`ellipsis-${i}`}>
                              <td colSpan={4} className="text-center text-[10px] text-muted-foreground/30 py-1">⋯</td>
                            </tr>
                          ) : (
                            <tr key={row.month} className="border-t border-border/50">
                              <td className="text-[11px] text-muted-foreground py-1">{row.month}</td>
                              <td className="text-right text-[11px] text-primary py-1">₪ {fmt(row.principal)}</td>
                              <td className="text-right text-[11px] text-amber-600 py-1">₪ {fmt(row.interest)}</td>
                              <td className="text-right text-[11px] text-muted-foreground py-1">₪ {fmt(row.balance)}</td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                    <p className="text-[10px] text-muted-foreground/50 mt-2 text-center">* Estimate only. Final terms may vary.</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Eligibility Requirements */}
        {/* <Card className="py-0 rounded-2xl shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-medium text-foreground">Eligibility Requirements</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <ul className="flex flex-col gap-2.5">
              {[
                'Minimum credit score of 620',
                'Stable income for at least 6 months',
                'Debt-to-income ratio below 45%',
                'Valid government-issued ID',
                'Resident or citizen status',
              ].map((req) => (
                <li key={req} className="flex items-start gap-2 text-[12px] text-muted-foreground">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  {req}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card> */}

      </div>
    </div>
  );
}

function SummaryField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium">{label}</p>
      <p className="text-[13px] text-foreground font-medium mt-0.5 tabular-nums">{value}</p>
    </div>
  );
}
