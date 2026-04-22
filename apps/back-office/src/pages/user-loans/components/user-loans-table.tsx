import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserLoan } from '@/types/user-loan.types';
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
import { MoreHorizontal, Eye, Search, Landmark } from 'lucide-react';

interface UserLoansTableProps {
  data: UserLoan[];
}

const STATUS_COLORS: Record<string, string> = {
  PENDING_DISBURSE: 'bg-amber-50 text-amber-700 border-amber-200',
  DISBURSED: 'bg-blue-50 text-blue-700 border-blue-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DELINQUENT: 'bg-orange-50 text-orange-700 border-orange-200',
  CLOSED: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  DEFAULTED: 'bg-red-50 text-red-600 border-red-200',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING_DISBURSE: 'Pending Disburse',
  DISBURSED: 'Disbursed',
  ACTIVE: 'Active',
  DELINQUENT: 'Delinquent',
  CLOSED: 'Closed',
  DEFAULTED: 'Defaulted',
};

export function UserLoansTable({ data }: UserLoansTableProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = data.filter(
    (loan) =>
      loan.id.toLowerCase().includes(search.toLowerCase()) ||
      loan.userId.toLowerCase().includes(search.toLowerCase()) ||
      loan.applicationId.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
              <Landmark className="w-4 h-4 text-[#3B7BBF]" />
            </div>
            <CardTitle className="text-sm font-medium text-[#2B4B7C]">User Loans</CardTitle>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search loans..."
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
                Loan ID
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                Principal
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                Term
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                Rate
              </TableHead>
              <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                Next Due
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
            {filtered.map((loan) => (
              <TableRow
                key={loan.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors border-border"
                onClick={() => navigate(`/user-loans/${loan.id}`)}
              >
                <TableCell className="pl-6 py-3">
                  <p className="text-[13px] font-medium text-primary font-mono">
                    {loan.loanNumber ?? '—'}
                  </p>
                </TableCell>
                <TableCell>
                  <span className="text-[13px] font-medium tabular-nums text-primary">
                    {loan.currency} {parseFloat(loan.principalAmount).toLocaleString()}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-[12px] text-muted-foreground">{loan.termMonths} mo</span>
                </TableCell>
                <TableCell>
                  <span className="text-[12px] text-muted-foreground">
                    {(parseFloat(loan.interestRate) * 100).toFixed(2)}%
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-[12px] text-muted-foreground">
                    {loan.nextDueDate ? new Date(loan.nextDueDate).toLocaleDateString() : '—'}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-medium ${STATUS_COLORS[loan.status] ?? 'bg-neutral-100 text-neutral-500'}`}
                  >
                    {STATUS_LABELS[loan.status] ?? loan.status}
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
                      <DropdownMenuItem onClick={() => navigate(`/user-loans/${loan.id}`)}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground text-sm">
                  No loans found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
