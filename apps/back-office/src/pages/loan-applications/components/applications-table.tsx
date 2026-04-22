import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { LoanApplication } from '@/types/loan-application.types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreHorizontal,
  Eye,
  Search,
  FileText,
} from 'lucide-react';

interface ApplicationsTableProps {
  data: LoanApplication[];
  onSelect?: (app: LoanApplication) => void;
}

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

export function ApplicationsTable({ data, onSelect }: ApplicationsTableProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filteredApplications = data.filter(app =>
    app.id.toLowerCase().includes(search.toLowerCase()) ||
    app.userName?.toLowerCase().includes(search.toLowerCase()) ||
    app.userEmail?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
              <FileText className="w-4 h-4 text-[#3B7BBF]" />
            </div>
            <CardTitle className="text-sm font-medium text-[#2B4B7C]">
              Loan Applications
            </CardTitle>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search applications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-55 h-8 pl-9 text-sm rounded-lg"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pl-6">
                Application
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                Customer
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 ">
                Amount
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                Date
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-center">
                Status
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pr-6 text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredApplications.map((app) => (
              <TableRow
                key={app.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors border-border"
                onClick={() => navigate(`/loan-applications/${app.id}`)}
              >
                <TableCell className="pl-6 py-3">
                  <p className="text-[13px] font-medium text-primary font-mono">
                    {app.applicationNumber ?? app.id.slice(0, 8) + '…'}
                  </p>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-[12px] font-medium text-primary">{app.userName || '—'}</p>
                    <p className="text-[11px] text-muted-foreground">{app.userEmail || '—'}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-[13px] font-medium tabular-nums text-primary">
                    ₪ {parseFloat(app.requestedAmount).toLocaleString()}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-[12px] text-muted-foreground">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-medium ${STATUS_COLORS[app.status] ?? 'bg-neutral-100 text-neutral-500'}`}
                  >
                    {STATUS_LABELS[app.status] ?? app.status}
                  </Badge>
                </TableCell>
                <TableCell className="pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate(`/loan-applications/${app.id}`)}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filteredApplications.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground text-sm">
                  No applications found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}