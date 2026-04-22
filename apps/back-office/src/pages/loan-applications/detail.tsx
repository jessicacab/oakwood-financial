import { useParams, useNavigate } from 'react-router-dom';
import { useLoanApplication, useApplicationNotes, useAddApplicationNote, useUpdateLoanApplicationStatus, useApplicationDocuments } from '@/hooks/use-loan-applications';
import type { LoanApplicationStatus, ApplicationNote } from '@/types/loan-application.types';
import type { ApplicationDocument } from '@/api/loan-applications.api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  User,
  FileText,
  MessageSquare,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Building,
  DollarSign,
  Calendar,
  Paperclip,
  ExternalLink,
  Send,
  Eye,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  SUBMITTED: 'bg-amber-50 text-amber-700 border-amber-200',
  IN_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-600 border-red-200',
  CANCELLED: 'bg-neutral-100 text-neutral-400 border-neutral-200',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  IN_REVIEW: 'In Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

export function LoanApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: application, isLoading, isError } = useLoanApplication(id!);
  const { data: notes = [], isLoading: notesLoading } = useApplicationNotes(id!);
  const { data: documents = [], isLoading: docsLoading } = useApplicationDocuments(id!);
  const { mutate: addNote, isPending: isAddingNote } = useAddApplicationNote(id!);
  const { mutate: updateStatus, isPending: isStatusPending } = useUpdateLoanApplicationStatus();

  const [newComment, setNewComment] = useState('');
  const [noteVisibility, setNoteVisibility] = useState<'INTERNAL' | 'CUSTOMER'>('INTERNAL');
  const [selectedStatus, setSelectedStatus] = useState<LoanApplicationStatus | ''>('');

  const handleAddComment = () => {
    if (newComment.trim()) {
      addNote({ content: newComment, visibility: noteVisibility }, {
        onSuccess: () => setNewComment(''),
      });
    }
  };

  const handleStatusChange = () => {
    if (selectedStatus && application) {
      updateStatus(
        { id: application.id, status: selectedStatus as LoanApplicationStatus },
        {
          onSuccess: () => setSelectedStatus(''),
          onError: (error: unknown) => {
            const message =
              (error as { response?: { data?: { message?: string } } })?.response?.data?.message
              ?? 'Failed to update status';
            toast.error(message);
          },
        }
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-sm text-muted-foreground">Loading application details...</p>
      </div>
    );
  }

  if (isError || !application) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <p className="text-sm text-red-500">Failed to load application details.</p>
        <Button onClick={() => navigate('/loan-applications')} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Applications
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            onClick={() => navigate('/loan-applications')}
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">
              Application Details
            </h1>
            <p className="text-sm text-neutral-500 mt-0.5 font-mono">
              {application.applicationNumber ?? application.id.slice(0, 8) + '…'}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-xs font-medium ${STATUS_COLORS[application.status] ?? 'bg-neutral-100 text-neutral-500'}`}
        >
          {STATUS_LABELS[application.status] ?? application.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Information */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <User className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                  Customer Information
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <User className="w-3 h-3" />
                    Full Name
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {application.userName || '—'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <Mail className="w-3 h-3" />
                    Email
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {application.userEmail || '—'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <Building className="w-3 h-3" />
                    User ID
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {application.userId}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Loan Details */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <FileText className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                  Loan Details
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <DollarSign className="w-3 h-3" />
                    Requested Amount
                  </Label>
                  <p className="text-lg font-semibold text-primary mt-1">
                    ₪ {parseFloat(application.requestedAmount).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Product
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {application.product}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Term
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {application.term}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    Created Date
                  </Label>
                  <p className="text-sm font-medium text-primary mt-1">
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {application.declaredIncome && (
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Declared Income
                    </Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      ₪ {parseFloat(application.declaredIncome).toLocaleString()}
                    </p>
                  </div>
                )}
                {application.declaredExpenses && (
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Declared Expenses
                    </Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      ₪ {parseFloat(application.declaredExpenses).toLocaleString()}
                    </p>
                  </div>
                )}
                {application.purpose && (
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground">
                      Purpose
                    </Label>
                    <p className="text-sm text-primary mt-1">
                      {application.purpose}
                    </p>
                  </div>
                )}
                {application.submittedAt && (
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Submitted At
                    </Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      {new Date(application.submittedAt).toLocaleString()}
                    </p>
                  </div>
                )}
                {application.decidedAt && (
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Decided At
                    </Label>
                    <p className="text-sm font-medium text-primary mt-1">
                      {new Date(application.decidedAt).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <MessageSquare className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                  Notes {notes.length > 0 && `(${notes.length})`}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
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
                  placeholder={noteVisibility === 'INTERNAL' ? 'Internal note (not visible to customer)…' : 'Visible to customer…'}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex justify-end">
                  <Button
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || isAddingNote}
                    size="sm"
                    className="gap-2 bg-[#3B7BBF] hover:bg-[#2B4B7C]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isAddingNote ? 'Sending…' : 'Add Note'}
                  </Button>
                </div>
              </div>

              {/* Notes List */}
              <div className="space-y-3 border-t pt-4">
                {notesLoading ? (
                  <p className="text-sm text-muted-foreground">Loading notes...</p>
                ) : notes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No notes yet</p>
                ) : (
                  notes.map((note: ApplicationNote) => (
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
                          <p className="text-sm font-medium text-primary">
                            {note.author?.name || 'Unknown User'}
                          </p>
                          {note.visibility === 'CUSTOMER' && (
                            <Badge className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0 border-0">
                              <Eye className="w-2.5 h-2.5 mr-1" /> Customer
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground shrink-0">
                          {new Date(note.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <p className="text-sm text-neutral-700">{note.content}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
          {/* Documents Section */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <Paperclip className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                  Documents {documents.length > 0 && `(${documents.length})`}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {docsLoading ? (
                <p className="text-sm text-muted-foreground">Loading documents...</p>
              ) : documents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No documents uploaded.</p>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc: ApplicationDocument) => (
                    <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3 bg-neutral-50/50">
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-primary truncate">{doc.fileName}</p>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">{doc.type}</p>
                        </div>
                      </div>
                      {doc.signedUrl && (
                        <a
                          href={doc.signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs font-medium text-[#3B7BBF] hover:underline shrink-0 ml-3"
                        >
                          <ExternalLink className="w-3 h-3" />
                          View
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Actions & Status */}
        <div className="space-y-6">
          {/* Status Update */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
                  <Clock className="w-4 h-4 text-[#3B7BBF]" />
                </div>
                <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                  Update Status
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {application.status === 'APPROVED' ? (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-3">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <p className="text-xs text-emerald-700 font-medium">
                    This application has been approved and its status can no longer be changed.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="status-select" className="text-xs text-muted-foreground">
                    Change Status
                  </Label>
                  <Select
                    value={selectedStatus}
                    onValueChange={(value) => setSelectedStatus(value as LoanApplicationStatus)}
                  >
                    <SelectTrigger id="status-select">
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SUBMITTED">Submitted</SelectItem>
                      <SelectItem value="IN_REVIEW">In Review</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleStatusChange}
                    disabled={!selectedStatus || isStatusPending || selectedStatus === application.status}
                    className="w-full bg-[#3B7BBF] hover:bg-[#2B4B7C]"
                    size="sm"
                  >
                    {isStatusPending ? 'Updating...' : 'Update Status'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                size="sm"
                disabled={isStatusPending || application.status === 'APPROVED'}
                onClick={() => updateStatus(
                  { id: application.id, status: 'APPROVED' },
                  { onError: (error: unknown) => toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to approve application') }
                )}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve Application
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                size="sm"
                disabled={isStatusPending || application.status === 'APPROVED' || application.status === 'REJECTED'}
                onClick={() => updateStatus(
                  { id: application.id, status: 'REJECTED' },
                  { onError: (error: unknown) => toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to reject application') }
                )}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject Application
              </Button>
            </CardContent>
          </Card>

          {/* Application Timeline */}
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#2B4B7C]">
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                    <div className="w-px flex-1 bg-neutral-200 mt-1" />
                  </div>
                  <div className="flex-1 pb-3">
                    <p className="text-xs font-medium text-primary">Created</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {application.submittedAt && (
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                      {application.decidedAt && <div className="w-px flex-1 bg-neutral-200 mt-1" />}
                    </div>
                    <div className="flex-1 pb-3">
                      <p className="text-xs font-medium text-primary">Submitted</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(application.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
                {application.decidedAt && (
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#3B7BBF]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-primary">Decided</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(application.decidedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
