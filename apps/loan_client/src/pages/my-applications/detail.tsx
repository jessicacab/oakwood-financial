import { useParams, useNavigate } from 'react-router-dom';
import { useRef, useState } from 'react';
import { useMyLoanApplication, useCancelLoanApplication, useApplicationNotes, useApplicationDocuments, useUploadApplicationDocument } from '@/hooks/use-loan-applications';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Search,
  ShieldCheck,
  Banknote,
  CheckCircle2,
  Clock,
  FileCheck,
  XCircle,
  MessageSquare,
  Paperclip,
  ExternalLink,
  Upload,
  FileText,
} from 'lucide-react';
import type { ApplicationStatus, ApplicationNote, ApplicationDocument } from '@/api/loan-applications.api';

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  ID: 'Identity Document',
  PROOF_OF_ADDRESS: 'Proof of Address',
  BANK_STATEMENT: 'Bank Statement',
  CONTRACT: 'Contract',
  OTHER: 'Other',
};

const UPLOADABLE_STATUSES: ApplicationStatus[] = ['DRAFT', 'SUBMITTED', 'IN_REVIEW'];

// ─── Review stages ──────────────────────────────────────────────────────────

const reviewStages = [
  { label: 'Submitted', icon: Search },
  { label: 'Underwriting',  icon: ShieldCheck },
  { label: 'Approval',      icon: Banknote },
];

function getReviewStage(status: ApplicationStatus): number {
  switch (status) {
    case 'SUBMITTED': return 0;
    case 'IN_REVIEW': return 1;
    case 'APPROVED':  return 3;
    default:          return -1;
  }
}

// ─── Status badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case 'SUBMITTED':
      return (
        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-[11px] font-medium">
          <Clock className="w-3 h-3 mr-1" /> Submitted
        </Badge>
      );
    case 'IN_REVIEW':
      return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 text-[11px] font-medium">
          <Search className="w-3 h-3 mr-1" /> Under Review
        </Badge>
      );
    case 'APPROVED':
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-[11px] font-medium">
          <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
        </Badge>
      );
    case 'REJECTED':
      return (
        <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-50 text-[11px] font-medium">
          <XCircle className="w-3 h-3 mr-1" /> Rejected
        </Badge>
      );
    case 'CANCELLED':
      return (
        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-[11px] font-medium">
          Cancelled
        </Badge>
      );
  }
}

// ─── Detail field ───────────────────────────────────────────────────────────

function Field({ label, value }: { label: string; value: string | undefined | null }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium">{label}</p>
      <p className="text-[13px] text-foreground font-medium mt-0.5">{value ?? '—'}</p>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: app, isLoading, isError } = useMyLoanApplication(id!);
  const { mutate: cancel, isPending: isCancelling } = useCancelLoanApplication();
  const { data: notes = [], isLoading: notesLoading } = useApplicationNotes(id!);
  const { data: documents = [], isLoading: docsLoading } = useApplicationDocuments(id!);
  const { mutate: uploadDoc, isPending: isUploading } = useUploadApplicationDocument(id!);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('OTHER');

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSelectedFile(e.target.files?.[0] ?? null);
  }

  function handleUpload() {
    if (!selectedFile) return;
    uploadDoc(
      { file: selectedFile, documentType: docType },
      {
        onSuccess: () => {
          setSelectedFile(null);
          setDocType('OTHER');
          if (fileInputRef.current) fileInputRef.current.value = '';
        },
      },
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 animate-pulse">
        <div className="h-4 bg-muted rounded w-32" />
        <div className="h-48 bg-muted rounded-2xl" />
      </div>
    );
  }

  if (isError || !app) {
    return <p className="text-sm text-red-500">Application not found.</p>;
  }

  const reviewStage  = getReviewStage(app.status);
  const showProgress = reviewStage >= 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Back */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors self-start"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Applications
      </button>

      {/* Main card */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground flex-wrap">
                {app.productName ?? 'Loan Application'}
                <StatusBadge status={app.status} />
              </CardTitle>
              <CardDescription className="mt-1.5 text-xs">
                Application {app.applicationNumber ?? app.id}
                {' · '}Submitted{' '}
                {new Date(app.submittedAt ?? app.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </CardDescription>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Requested Amount</p>
              <p className="text-xl font-semibold text-foreground tabular-nums">
                ₪ {parseFloat(app.requestedAmount).toLocaleString()}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          {/* Review Progress */}
          {showProgress && (
            <div className="relative">
              <div className="flex items-center justify-between">
                {reviewStages.map((stage, index) => {
                  const isCompleted = index < reviewStage;
                  const isCurrent   = index === reviewStage;
                  const StageIcon   = stage.icon;
                  return (
                    <div key={stage.label} className="flex flex-col items-center gap-2 relative z-10">
                      <div
                        className={[
                          'flex items-center justify-center w-9 h-9 rounded-full border-2 transition-colors',
                          isCompleted
                            ? 'bg-primary border-primary'
                            : isCurrent
                              ? 'bg-card border-accent'
                              : 'bg-card border-border',
                        ].join(' ')}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                        ) : (
                          <StageIcon
                            className={isCurrent ? 'w-4 h-4 text-accent' : 'w-4 h-4 text-muted-foreground/50'}
                            strokeWidth={1.5}
                          />
                        )}
                      </div>
                      <span
                        className={[
                          'text-[11px] font-medium text-center max-w-20 leading-tight',
                          isCompleted || isCurrent ? 'text-foreground' : 'text-muted-foreground',
                        ].join(' ')}
                      >
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="absolute top-4.5 left-4.5 right-4.5 h-px bg-border z-0">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${Math.min((reviewStage / (reviewStages.length - 1)) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}

          <Separator />

          {/* Detail grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
            <Field
              label="Requested Amount"
              value={`₪ ${parseFloat(app.requestedAmount).toLocaleString()}`}
            />
            <Field
              label="Term"
              value={app.term ?? (app.requestedTermMonths != null ? `${app.requestedTermMonths} months` : undefined)}
            />
            <Field label="Employment" value={app.employmentStatus} />
            <Field
              label="Monthly Income"
              value={app.monthlyIncome ? `₪ ${parseFloat(app.monthlyIncome).toLocaleString()}` : undefined}
            />
            {app.declaredExpenses && (
              <Field
                label="Monthly Expenses"
                value={`₪ ${parseFloat(app.declaredExpenses).toLocaleString()}`}
              />
            )}
            <Field label="Applied" value={new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
            <Field
              label="Submitted"
              value={app.submittedAt
                ? new Date(app.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : undefined}
            />
            {app.decidedAt && (
              <Field
                label="Decided"
                value={new Date(app.decidedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              />
            )}
          </div>

          {/* Purpose */}
          {app.purpose && (
            <>
              <Separator />
              <div>
                <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium mb-1.5">Purpose</p>
                <p className="text-[13px] text-foreground leading-relaxed">{app.purpose}</p>
              </div>
            </>
          )}

          {/* Cancel */}
          {app.status === 'SUBMITTED' && (
            <>
              <Separator />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => cancel(app.id)}
                  disabled={isCancelling}
                  className="h-9 px-4 rounded-lg bg-red-50 text-red-600 text-[13px] font-medium hover:bg-red-100 transition-colors disabled:opacity-50 border border-red-100"
                >
                  {isCancelling ? 'Cancelling…' : 'Cancel Application'}
                </button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Notes / Comments card */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-[13px] font-medium text-foreground">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            Comments {notes.length > 0 && `(${notes.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notesLoading ? (
            <div className="flex flex-col gap-2 animate-pulse">
              <div className="h-16 bg-muted rounded-lg" />
              <div className="h-16 bg-muted rounded-lg" />
            </div>
          ) : notes.length === 0 ? (
            <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 border border-border">
              <FileCheck className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] font-medium text-foreground uppercase tracking-wide">Latest Update</p>
                <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                  No comments yet. Our team will add updates as your application progresses.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {notes.map((note: ApplicationNote) => (
                <div key={note.id} className="rounded-lg border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[12px] font-semibold text-foreground">
                      {note.author?.name ?? 'Staff'}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(note.createdAt).toLocaleString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{note.content}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documents card */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-[13px] font-medium text-foreground">
            <Paperclip className="w-4 h-4 text-muted-foreground" />
            Documents {documents.length > 0 && `(${documents.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {/* Document list */}
          {docsLoading ? (
            <div className="flex flex-col gap-2 animate-pulse">
              <div className="h-10 bg-muted rounded-lg" />
              <div className="h-10 bg-muted rounded-lg" />
            </div>
          ) : documents.length === 0 ? (
            <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 border border-border">
              <FileText className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] font-medium text-foreground uppercase tracking-wide">No Documents</p>
                <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                  No documents uploaded yet. Use the form below to attach files to this application.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {documents.map((doc: ApplicationDocument) => (
                <div key={doc.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-foreground truncate">{doc.fileName}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {DOCUMENT_TYPE_LABELS[doc.type] ?? doc.type.replace(/_/g, ' ')}
                        {' · '}{(doc.sizeBytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  {doc.signedUrl && (
                    <a
                      href={doc.signedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground transition-colors shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Upload form — only on non-terminal statuses */}
          {app && UPLOADABLE_STATUSES.includes(app.status) && (
            <>
              <Separator />
              <div className="flex flex-col gap-3">
                <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-medium">Upload Document</p>

                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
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
                    id="doc-file-input"
                    className="sr-only"
                    onChange={handleFileChange}
                    accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.doc,.docx,.xls,.xlsx"
                  />
                  <label
                    htmlFor="doc-file-input"
                    className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-muted/50 text-[12px] text-muted-foreground hover:bg-muted cursor-pointer transition-colors shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Choose File
                  </label>
                  <span className="text-[12px] text-muted-foreground truncate flex-1 min-w-0">
                    {selectedFile ? selectedFile.name : 'No file chosen'}
                  </span>
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!selectedFile || isUploading}
                    className="h-9 px-4 rounded-lg bg-foreground text-background text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-40 shrink-0"
                  >
                    {isUploading ? 'Uploading…' : 'Upload'}
                  </button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
