import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef } from 'react';
import {
  useMyCheckRequest,
  useCheckNotes,
  useMyCheckDocuments,
  useCancelCheckRequest,
  useUploadCheckDocument,
} from '@/hooks/use-check-discounting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  FileText,
  Ban,
  MessageSquare,
  ExternalLink,
  Upload,
  Paperclip,
} from 'lucide-react';
import type { CheckStatus } from '@/api/check-discounting.api';

function fmt(val: string | number) {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StatusBadge({ status }: { status: CheckStatus }) {
  switch (status) {
    case 'PENDING':
      return <Badge className="bg-muted text-muted-foreground text-[11px]"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    case 'IN_PROCESS':
      return <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[11px]"><Clock className="w-3 h-3 mr-1" /> In Process</Badge>;
    case 'WAITING_FOR_DOCUMENTS':
      return <Badge className="bg-orange-50 text-orange-700 border-orange-200 text-[11px]"><FileText className="w-3 h-3 mr-1" /> Docs Required</Badge>;
    case 'FOLLOW_UP_LATER':
      return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[11px]">Follow Up</Badge>;
    case 'LIMIT_EXCEEDED':
      return <Badge className="bg-red-50 text-red-700 border-red-200 text-[11px]"><AlertTriangle className="w-3 h-3 mr-1" /> Limit Exceeded</Badge>;
    case 'APPROVED':
      return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]"><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</Badge>;
    case 'REJECTED':
      return <Badge className="bg-red-50 text-red-700 border-red-200 text-[11px]"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
    case 'COMPLETED':
      return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]"><CheckCircle2 className="w-3 h-3 mr-1" /> Completed</Badge>;
    case 'CANCELLED':
      return <Badge className="bg-muted text-muted-foreground text-[11px]"><Ban className="w-3 h-3 mr-1" /> Cancelled</Badge>;
  }
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium">{label}</p>
      <p className="text-[13px] text-foreground font-medium mt-0.5">{value ?? '—'}</p>
    </div>
  );
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  CHECK_SCAN:       'Check Scan',
  ID_DOCUMENT:      'ID Document',
  BUSINESS_LICENSE: 'Business License',
  BANK_STATEMENT:   'Bank Statement',
  OTHER:            'Other',
};

const UPLOADABLE_STATUSES: CheckStatus[] = [
  'PENDING', 'IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER', 'LIMIT_EXCEEDED',
];

export function CheckRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: req, isLoading } = useMyCheckRequest(id!);
  const { data: notes = [] }     = useCheckNotes(id!);
  const { data: documents = [] } = useMyCheckDocuments(id!);
  const { mutate: cancel, isPending: isCancelling } = useCancelCheckRequest();
  const { mutate: uploadDoc, isPending: isUploading } = useUploadCheckDocument(id!);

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
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-6">
            <div className="h-4 bg-muted rounded w-1/3 mb-4" />
            <div className="h-3 bg-muted rounded w-2/3 mb-2" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!req) {
    return <p className="text-sm text-red-500">Request not found.</p>;
  }

  const currencySymbol = req.currency === 'ILS' ? '₪' : req.currency;
  const canCancel = req.status === 'PENDING';

  return (
    <div className="flex flex-col gap-5">
      {/* Back */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors self-start"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Requests
      </button>

      {/* Main card */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground flex-wrap">
                Check #{req.checkNumber}
                <StatusBadge status={req.status} />
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1.5">
                {req.requestNumber}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Amount</p>
              <p className="text-xl font-semibold tabular-nums text-foreground">
                {currencySymbol} {fmt(req.checkAmount)}
              </p>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="flex flex-col gap-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
            <Field label="Check Due Date"  value={req.checkDate} />
            <Field label="Check Type"  value={req.checkType === 'PERSONAL' ? 'Personal' : 'Business'} />
            <Field label="Issuer"      value={req.issuerName} />
            <Field label="Bank"        value={req.bankName} />
            <Field label="Submitted"   value={new Date(req.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
            {req.resolvedAt && (
              <Field label="Resolved"  value={new Date(req.resolvedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
            )}
          </div>

          {req.additionalNotes && (
            <>
              <Separator />
              <div>
                <p className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground font-medium mb-1.5">Notes</p>
                <p className="text-[13px] text-foreground leading-relaxed">{req.additionalNotes}</p>
              </div>
            </>
          )}

          {canCancel && (
            <>
              <Separator />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => cancel(req.id, { onSuccess: () => navigate('/check-discounting') })}
                  disabled={isCancelling}
                  className="h-9 px-4 rounded-lg bg-red-50 text-red-600 text-[13px] font-medium hover:bg-red-100 transition-colors disabled:opacity-50 border border-red-100"
                >
                  {isCancelling ? 'Cancelling…' : 'Cancel Request'}
                </button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Messages / notes from officer */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-[13px] font-medium text-foreground">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            Messages {notes.length > 0 && `(${notes.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notes.length === 0 ? (
            <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 border border-border">
              <MessageSquare className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] font-medium text-foreground uppercase tracking-wide">No Messages</p>
                <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                  No messages yet. Our team will add updates as your request progresses.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {notes.map((note) => (
                <div key={note.id} className="rounded-lg border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[12px] font-semibold text-foreground">{note.authorName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <p className="text-[12px] text-muted-foreground leading-relaxed">{note.content}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documents */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-[13px] font-medium text-foreground">
            <Paperclip className="w-4 h-4 text-muted-foreground" />
            Documents {documents.length > 0 && `(${documents.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">

          {/* Document list */}
          {documents.length === 0 ? (
            <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 border border-border">
              <FileText className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] font-medium text-foreground uppercase tracking-wide">No Documents</p>
                <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                  No documents uploaded yet. Use the form below to attach files to this request.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-foreground truncate">{doc.fileName}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {DOCUMENT_TYPE_LABELS[doc.documentType] ?? doc.documentType.replace(/_/g, ' ')}
                        {' · '}{(doc.sizeBytes / 1024).toFixed(1)} KB
                        {doc.status === 'VERIFIED' && (
                          <span className="ml-2 text-emerald-600 font-medium">· Verified</span>
                        )}
                        {doc.status === 'REJECTED' && (
                          <span className="ml-2 text-red-500 font-medium">· Rejected{doc.rejectionReason ? `: ${doc.rejectionReason}` : ''}</span>
                        )}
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
          {req && UPLOADABLE_STATUSES.includes(req.status) && (
            <>
              <Separator />
              <div className="flex flex-col gap-3">
                <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-medium">Upload Document</p>

                {/* Document type selector */}
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="h-9 rounded-lg border border-border bg-background px-3 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>

                {/* File picker + upload button */}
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
