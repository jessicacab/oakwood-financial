import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useCheckRequest,
  useCheckNotes,
  useCheckDocuments,
  useCheckAuditLogs,
  useUpdateCheckStatus,
  useAddCheckNote,
  useMarkCheckTaskDone,
  useVerifyDocument,
} from '@/hooks/use-check-discounting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  CheckCircle2,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  FileText,
  Ban,
  MessageSquare,
  History,
  Send,
  Check,
  Eye,
  ExternalLink,
  User,
  Mail,
  Banknote,
  Building2,
  CalendarDays,
} from 'lucide-react';
import type { CheckStatus } from '@/api/check-discounting.api';

// ─── Helpers ───────────────────────────────────────────────────────────────

function fmt(val: string | number) {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StatusBadge({ status }: { status: CheckStatus }) {
  switch (status) {
    case 'PENDING':               return <Badge variant="outline" className="text-[11px]"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    case 'IN_PROCESS':            return <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[11px]"><Clock className="w-3 h-3 mr-1" /> In Process</Badge>;
    case 'WAITING_FOR_DOCUMENTS': return <Badge className="bg-orange-50 text-orange-700 border-orange-200 text-[11px]"><FileText className="w-3 h-3 mr-1" /> Docs Required</Badge>;
    case 'FOLLOW_UP_LATER':       return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[11px]">Follow Up</Badge>;
    case 'LIMIT_EXCEEDED':        return <Badge className="bg-red-50 text-red-700 border-red-200 text-[11px]"><AlertTriangle className="w-3 h-3 mr-1" /> Limit Exceeded</Badge>;
    case 'APPROVED':              return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]"><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</Badge>;
    case 'REJECTED':              return <Badge className="bg-red-50 text-red-700 border-red-200 text-[11px]"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
    case 'COMPLETED':             return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]"><CheckCircle2 className="w-3 h-3 mr-1" /> Completed</Badge>;
    case 'CANCELLED':             return <Badge variant="outline" className="text-[11px]"><Ban className="w-3 h-3 mr-1" /> Cancelled</Badge>;
  }
}

const STATUS_LABELS: Record<CheckStatus, string> = {
  IN_PROCESS:            'In Process',
  WAITING_FOR_DOCUMENTS: 'Waiting for Documents',
  FOLLOW_UP_LATER:       'Follow Up Later',
  LIMIT_EXCEEDED:        'Limit Exceeded',
  APPROVED:              'Approved',
  REJECTED:              'Rejected',
  COMPLETED:             'Completed',
  CANCELLED:             'Cancelled',
  PENDING:               'Pending',
};

const NEXT_STATUSES: Record<CheckStatus, CheckStatus[]> = {
  PENDING:                ['IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'APPROVED', 'REJECTED', 'CANCELLED'],
  IN_PROCESS:             ['WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER', 'APPROVED', 'REJECTED', 'CANCELLED'],
  WAITING_FOR_DOCUMENTS:  ['IN_PROCESS', 'FOLLOW_UP_LATER', 'APPROVED', 'REJECTED', 'CANCELLED'],
  FOLLOW_UP_LATER:        ['IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'APPROVED', 'REJECTED', 'CANCELLED'],
  LIMIT_EXCEEDED:         ['IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED:               ['COMPLETED'],
  REJECTED:               [],
  COMPLETED:              [],
  CANCELLED:              [],
};

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
        <Icon className="w-4 h-4 text-[#3B7BBF]" />
      </div>
      <CardTitle className="text-sm font-medium text-[#2B4B7C]">{title}</CardTitle>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <p className="text-sm font-medium text-primary mt-1">{value ?? '—'}</p>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export function CheckDiscountingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: req, isLoading } = useCheckRequest(id!);
  const { data: notes = [] }     = useCheckNotes(id!);
  const { data: documents = [] } = useCheckDocuments(id!);
  const { data: auditLogs = [] } = useCheckAuditLogs(id!);

  const { mutate: updateStatus, isPending: isUpdatingStatus } = useUpdateCheckStatus(id!);
  const { mutate: addNote, isPending: isAddingNote }           = useAddCheckNote(id!);
  const { mutate: markDone }                                   = useMarkCheckTaskDone(id!);
  const { mutate: verifyDoc, isPending: isVerifying }          = useVerifyDocument(id!);

  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusReason, setStatusReason]     = useState('');
  const [noteContent, setNoteContent]       = useState('');
  const [noteVisibility, setNoteVisibility] = useState<'INTERNAL' | 'CUSTOMER'>('INTERNAL');
  const [activeTab, setActiveTab]           = useState<'notes' | 'documents' | 'audit'>('notes');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded w-48 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {[1, 2].map((i) => (
              <Card key={i} className="rounded-2xl border-0 shadow-sm animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-muted rounded w-1/3 mb-4" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!req) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-sm text-red-500">Request not found.</p>
        <Button onClick={() => navigate('/check-discounting')} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Requests
        </Button>
      </div>
    );
  }

  const currencySymbol       = req.currency === 'ILS' ? '₪' : req.currency;
  const availableNextStatuses = NEXT_STATUSES[req.status] ?? [];
  const isTerminal           = availableNextStatuses.length === 0;

  const handleStatusUpdate = () => {
    if (!selectedStatus) return;
    updateStatus(
      { status: selectedStatus as CheckStatus, reason: statusReason || undefined },
      { onSuccess: () => { setSelectedStatus(''); setStatusReason(''); } },
    );
  };

  const handleAddNote = () => {
    if (!noteContent.trim()) return;
    addNote(
      { content: noteContent, visibility: noteVisibility },
      { onSuccess: () => setNoteContent('') },
    );
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button onClick={() => navigate('/check-discounting')} variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">Check Request Details</h1>
            <p className="text-sm text-neutral-500 mt-0.5 font-mono">{req.requestNumber}</p>
          </div>
        </div>
        <StatusBadge status={req.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left / Main ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Customer Information */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <SectionHeader icon={User} title="Customer Information" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Full Name" value={req.userName} />
                <Field label="Email"     value={req.userEmail} />
              </div>
            </CardContent>
          </Card>

          {/* Check Details */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <SectionHeader icon={Banknote} title="Check Details" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Amount</Label>
                  <p className="text-lg font-semibold text-primary mt-1">
                    {currencySymbol} {fmt(req.checkAmount)}
                  </p>
                </div>
                <Field label="Check Number" value={req.checkNumber} />
                <Field label="Check Due Date"   value={req.checkDate} />
                <Field label="Check Type"   value={req.checkType === 'PERSONAL' ? 'Personal' : 'Business'} />
                <Field label="Issuer Name"  value={req.issuerName} />
                <Field label="Bank Name"    value={req.bankName} />
                {req.limitAtSubmission && (
                  <Field label="Limit at Submission" value={`${currencySymbol} ${fmt(req.limitAtSubmission)}`} />
                )}
                {req.usedAtSubmission && (
                  <Field label="Used at Submission" value={`${currencySymbol} ${fmt(req.usedAtSubmission)}`} />
                )}
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <CalendarDays className="w-3 h-3" /> Submitted
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {new Date(req.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                {req.resolvedAt && (
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <CalendarDays className="w-3 h-3" /> Resolved
                    </Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      {new Date(req.resolvedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                )}
              </div>
              {req.additionalNotes && (
                <div className="pt-2 border-t border-border">
                  <Label className="text-xs text-muted-foreground">Additional Notes</Label>
                  <p className="text-sm text-primary mt-1 leading-relaxed">{req.additionalNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes / Documents / Audit tabs */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-0">
              <div className="flex items-center gap-2 mb-0">
                {(['notes', 'documents', 'audit'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={[
                      'flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium capitalize transition-colors border-b-2 -mb-px',
                      activeTab === tab
                        ? 'border-[#3B7BBF] text-[#3B7BBF]'
                        : 'border-transparent text-muted-foreground hover:text-foreground',
                    ].join(' ')}
                  >
                    {tab === 'notes'     && <MessageSquare className="w-3.5 h-3.5" />}
                    {tab === 'documents' && <FileText       className="w-3.5 h-3.5" />}
                    {tab === 'audit'     && <History        className="w-3.5 h-3.5" />}
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    {tab === 'notes' && notes.length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#3B7BBF]/10 text-[#3B7BBF] text-[10px]">{notes.length}</span>
                    )}
                    {tab === 'documents' && documents.length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#3B7BBF]/10 text-[#3B7BBF] text-[10px]">{documents.length}</span>
                    )}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">

              {/* ── Notes tab ── */}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  {/* Visibility toggle + compose */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      {(['INTERNAL', 'CUSTOMER'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setNoteVisibility(v)}
                          className={[
                            'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                            noteVisibility === v
                              ? 'bg-[#3B7BBF] text-white'
                              : 'bg-muted text-muted-foreground hover:text-foreground',
                          ].join(' ')}
                        >
                          {v === 'INTERNAL' ? 'Internal' : 'Customer Visible'}
                        </button>
                      ))}
                    </div>
                    <Textarea
                      rows={3}
                      placeholder="Write a note…"
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="resize-none"
                    />
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        disabled={!noteContent.trim() || isAddingNote}
                        onClick={handleAddNote}
                        className="gap-2 bg-[#3B7BBF] hover:bg-[#2B4B7C]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {isAddingNote ? 'Sending…' : 'Add Note'}
                      </Button>
                    </div>
                  </div>

                  {/* Notes list */}
                  <div className="space-y-3 border-t pt-4">
                    {notes.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No notes yet.</p>
                    ) : (
                      notes.map((note) => (
                        <div
                          key={note.id}
                          className={[
                            'border rounded-lg p-3 space-y-2',
                            note.visibility === 'CUSTOMER'
                              ? 'bg-blue-50/50 border-blue-200'
                              : 'bg-neutral-50/50',
                          ].join(' ')}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-medium text-primary">{note.authorName}</p>
                              {note.visibility === 'CUSTOMER' && (
                                <Badge className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0">
                                  <Eye className="w-2.5 h-2.5 mr-1" /> Customer
                                </Badge>
                              )}
                              {note.isTask && !note.taskDone && (
                                <button
                                  type="button"
                                  onClick={() => markDone(note.id)}
                                  className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors"
                                >
                                  <Check className="w-2.5 h-2.5" /> Mark done
                                </button>
                              )}
                              {note.isTask && note.taskDone && (
                                <Badge className="bg-emerald-100 text-emerald-700 text-[10px] px-1.5 py-0">
                                  <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> Done
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground shrink-0">
                              {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                          <p className="text-sm text-neutral-700">{note.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ── Documents tab ── */}
              {activeTab === 'documents' && (
                <div className="space-y-3">
                  {documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No documents uploaded.</p>
                  ) : (
                    documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#3B7BBF]/10 shrink-0">
                            <FileText className="w-4 h-4 text-[#3B7BBF]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-primary truncate">{doc.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {doc.documentType.replace(/_/g, ' ')} · {(doc.sizeBytes / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {doc.signedUrl && (
                            <a
                              href={doc.signedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 h-7 px-3 rounded-md border border-border bg-background text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" /> View
                            </a>
                          )}
                          {doc.status === 'UPLOADED' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isVerifying}
                                onClick={() => verifyDoc({ docId: doc.id, status: 'VERIFIED' })}
                                className="h-7 px-3 text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs gap-1"
                              >
                                <Check className="w-3 h-3" /> Verify
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isVerifying}
                                onClick={() => verifyDoc({ docId: doc.id, status: 'REJECTED', rejectionReason: 'Document not acceptable' })}
                                className="h-7 px-3 text-red-600 border-red-200 bg-red-50 hover:bg-red-100 text-xs gap-1"
                              >
                                <XCircle className="w-3 h-3" /> Reject
                              </Button>
                            </>
                          )}
                          {doc.status === 'VERIFIED' && (
                            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]">
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                            </Badge>
                          )}
                          {doc.status === 'REJECTED' && (
                            <Badge className="bg-red-50 text-red-700 border-red-200 text-[11px]">
                              <XCircle className="w-3 h-3 mr-1" /> Rejected
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── Audit tab ── */}
              {activeTab === 'audit' && (
                <div className="space-y-3">
                  {auditLogs.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No audit events yet.</p>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-7 h-7 rounded-full bg-[#3B7BBF]/10 flex items-center justify-center shrink-0">
                            <History className="w-3 h-3 text-[#3B7BBF]" />
                          </div>
                          <div className="w-px flex-1 bg-neutral-200 mt-1" />
                        </div>
                        <div className="flex-1 pb-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium text-primary">
                              {log.event.replace(/_/g, ' ')}
                            </p>
                            <p className="text-xs text-muted-foreground shrink-0">
                              {new Date(log.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                          {log.actorName && (
                            <p className="text-xs text-muted-foreground mt-0.5">by {log.actorName}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

            </CardContent>
          </Card>
        </div>

        {/* ── Right sidebar ── */}
        <div className="space-y-6">

          {/* Status Update */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <SectionHeader icon={Clock} title="Update Status" />
            </CardHeader>
            <CardContent className="space-y-4">
              {isTerminal ? (
                <div className="flex items-center gap-2 rounded-lg bg-muted border border-border px-3 py-3">
                  <CheckCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                  <p className="text-xs text-muted-foreground font-medium">
                    This request is in a terminal state ({req.status.replace(/_/g, ' ')}) and cannot be changed.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">New Status</Label>
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select new status…" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableNextStatuses.map((s) => (
                          <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {selectedStatus && (
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Reason (optional)</Label>
                      <input
                        type="text"
                        className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm placeholder:text-muted-foreground outline-none focus:border-[#3B7BBF] focus:ring-2 focus:ring-[#3B7BBF]/10 transition-colors"
                        placeholder="e.g. Documents verified"
                        value={statusReason}
                        onChange={(e) => setStatusReason(e.target.value)}
                      />
                    </div>
                  )}
                  <Button
                    className="w-full bg-[#3B7BBF] hover:bg-[#2B4B7C]"
                    size="sm"
                    disabled={!selectedStatus || isUpdatingStatus}
                    onClick={handleStatusUpdate}
                  >
                    {isUpdatingStatus ? 'Updating…' : 'Update Status'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          {!isTerminal && (
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {availableNextStatuses.includes('APPROVED') && (
                  <Button
                    variant="outline"
                    className="w-full justify-start text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100"
                    size="sm"
                    disabled={isUpdatingStatus}
                    onClick={() => updateStatus({ status: 'APPROVED' })}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" /> Approve Request
                  </Button>
                )}
                {availableNextStatuses.includes('REJECTED') && (
                  <Button
                    variant="outline"
                    className="w-full justify-start text-red-600 border-red-200 bg-red-50 hover:bg-red-100"
                    size="sm"
                    disabled={isUpdatingStatus}
                    onClick={() => updateStatus({ status: 'REJECTED' })}
                  >
                    <XCircle className="w-4 h-4 mr-2" /> Reject Request
                  </Button>
                )}
                {availableNextStatuses.includes('COMPLETED') && (
                  <Button
                    variant="outline"
                    className="w-full justify-start text-[#3B7BBF] border-[#3B7BBF]/20 bg-[#3B7BBF]/5 hover:bg-[#3B7BBF]/10"
                    size="sm"
                    disabled={isUpdatingStatus}
                    onClick={() => updateStatus({ status: 'COMPLETED' })}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Complete
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <SectionHeader icon={History} title="Timeline" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                    <div className="w-px flex-1 bg-neutral-200 mt-1" />
                  </div>
                  <div className="flex-1 pb-3">
                    <p className="text-xs font-medium text-primary">Submitted</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(req.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-2 h-2 rounded-full ${req.resolvedAt ? 'bg-[#3B7BBF]' : 'bg-neutral-200'}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-primary">
                      {req.resolvedAt ? 'Resolved' : 'Pending Resolution'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {req.resolvedAt
                        ? new Date(req.resolvedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
