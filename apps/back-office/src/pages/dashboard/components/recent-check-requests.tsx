import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FileText, ChevronRight, Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import type { CheckStatus } from '@/api/check-discounting.api';
import type { DashboardCheckRequest } from '@/types/dashboard.types';

function fmt(val: string | number) {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StatusBadge({ status }: { status: CheckStatus }) {
  switch (status) {
    case 'PENDING':
      return <Badge variant="outline" className="text-[10px]"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    case 'IN_PROCESS':
      return <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]"><Clock className="w-3 h-3 mr-1" />In Process</Badge>;
    case 'WAITING_FOR_DOCUMENTS':
      return <Badge className="bg-orange-50 text-orange-700 border-orange-200 text-[10px]"><FileText className="w-3 h-3 mr-1" />Docs Required</Badge>;
    case 'FOLLOW_UP_LATER':
      return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px]">Follow Up</Badge>;
    case 'LIMIT_EXCEEDED':
      return <Badge className="bg-red-50 text-red-700 border-red-200 text-[10px]"><AlertTriangle className="w-3 h-3 mr-1" />Limit Exceeded</Badge>;
    case 'APPROVED':
      return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
    case 'REJECTED':
      return <Badge className="bg-red-50 text-red-700 border-red-200 text-[10px]"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
    case 'COMPLETED':
      return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
    case 'CANCELLED':
      return <Badge variant="outline" className="text-[10px]">Cancelled</Badge>;
  }
}

interface RecentCheckRequestsProps {
  requests: DashboardCheckRequest[];
  title?: string;
}

export function RecentCheckRequests({ requests, title }: RecentCheckRequestsProps) {
  const navigate = useNavigate();

  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
            <FileText className="w-4 h-4 text-[#3B7BBF]" />
          </div>
          <CardTitle className="text-sm font-medium text-[#2B4B7C]">
            {title ?? 'Recent Check Requests'}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pl-6">
                  Request #
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                  Customer
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-right">
                  Amount
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-center">
                  Status
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pr-6 text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((req) => (
                <TableRow
                  key={req.id}
                  className="cursor-pointer hover:bg-muted/50 transition-colors border-border"
                  onClick={() => navigate(`/check-discounting/${req.id}`)}
                >
                  <TableCell className="pl-6 py-3">
                    <div className="w-32">
                      <p className="text-[13px] font-medium text-primary font-mono">{req.requestNumber}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="w-32">
                      <p className="text-[12px] text-primary">{req.userName ?? '—'}</p>
                      <p className="text-[11px] text-muted-foreground text-ellipsis overflow-hidden whitespace-nowrap">
                        {req.userEmail ?? ''}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-[13px] font-num tabular-nums text-primary">
                      {req.currency === 'ILS' ? '₪' : req.currency} {fmt(req.checkAmount)}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <StatusBadge status={req.status} />
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-[11px] text-muted-foreground hover:text-primary"
                      onClick={(e) => { e.stopPropagation(); navigate(`/check-discounting/${req.id}`); }}
                    >
                      View
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {requests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground text-sm">
                    No check requests found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
