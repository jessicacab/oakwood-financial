import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckRequests } from '@/hooks/use-check-discounting';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import type { CheckStatus } from '@/api/check-discounting.api';

function fmt(val: string | number) {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StatusBadge({ status }: { status: CheckStatus }) {
  switch (status) {
    case 'PENDING':
      return <Badge variant="outline" className="text-[11px]"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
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
      return <Badge variant="outline" className="text-[11px]">Cancelled</Badge>;
  }
}

const STATUS_OPTIONS: CheckStatus[] = [
  'PENDING', 'IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER',
  'LIMIT_EXCEEDED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED',
];

export function CheckDiscountingAdminPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data: requests = [], isLoading } = useCheckRequests({
    search: search || undefined,
    status: status || undefined,
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9 h-9 text-sm"
            placeholder="Search by customer, check number, request number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 min-w-[160px]"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <Card className="rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Check Discounting Requests
            {!isLoading && <span className="ml-2 text-muted-foreground font-normal">({requests.length})</span>}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <FileText className="w-10 h-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No requests found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Request #</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Customer</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Check #</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Amount</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr
                      key={req.id}
                      onClick={() => navigate(`/check-discounting/${req.id}`)}
                      className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{req.requestNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-xs">{req.userName ?? '—'}</div>
                        <div className="text-[11px] text-muted-foreground">{req.userEmail}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">{req.checkNumber}</td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-xs">
                        {req.currency === 'ILS' ? '₪' : req.currency} {fmt(req.checkAmount)}
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
