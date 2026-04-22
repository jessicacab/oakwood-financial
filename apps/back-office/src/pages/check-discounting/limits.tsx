import { useState } from 'react';
import { useAllCheckLimits, useSetCheckLimit } from '@/hooks/use-check-discounting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Ban, CheckCircle2, Edit2, X, Check } from 'lucide-react';

function fmt(val: string | number) {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface EditState {
  userId: string;
  maxLimit: string;
  currency: string;
  isBlocked: boolean;
  blockedReason: string;
}

export function CheckDiscountingLimitsPage() {
  const { data: limits = [], isLoading } = useAllCheckLimits();
  const { mutate: setLimit, isPending }  = useSetCheckLimit();
  const [search, setSearch]              = useState('');
  const [editing, setEditing]            = useState<EditState | null>(null);

  const filtered = limits.filter((l) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      l.userName?.toLowerCase().includes(q) ||
      l.userEmail?.toLowerCase().includes(q)
    );
  });

  const startEdit = (limit: typeof limits[0]) => {
    setEditing({
      userId:       limit.userId,
      maxLimit:     String(parseFloat(limit.maxLimit)),
      currency:     limit.currency,
      isBlocked:    limit.isBlocked,
      blockedReason: limit.blockedReason ?? '',
    });
  };

  const saveEdit = () => {
    if (!editing) return;
    setLimit(
      {
        userId:       editing.userId,
        maxLimit:     Number(editing.maxLimit),
        currency:     editing.currency,
        isBlocked:    editing.isBlocked,
        blockedReason: editing.blockedReason || undefined,
      },
      { onSuccess: () => setEditing(null) },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Customer Limits</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9 h-9 text-sm w-64"
            placeholder="Search customers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Discounting Limits
            {!isLoading && <span className="ml-2 text-muted-foreground font-normal">({filtered.length})</span>}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-12">No limits configured.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Customer</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Max Limit</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Updated</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((limit) => {
                    const isEditingThis = editing?.userId === limit.userId;
                    const currencySymbol = limit.currency === 'ILS' ? '₪' : limit.currency;

                    return (
                      <tr key={limit.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium text-xs">{limit.userName ?? '—'}</div>
                          <div className="text-[11px] text-muted-foreground">{limit.userEmail}</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isEditingThis ? (
                            <input
                              type="number"
                              min="0"
                              step="100"
                              className="w-28 h-7 rounded-md border border-border bg-background px-2 text-xs text-right"
                              value={editing.maxLimit}
                              onChange={(e) => setEditing((prev) => prev ? { ...prev, maxLimit: e.target.value } : prev)}
                            />
                          ) : (
                            <span className="font-medium tabular-nums text-xs">
                              {currencySymbol} {fmt(limit.maxLimit)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {isEditingThis ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`blocked-${limit.id}`}
                                checked={editing.isBlocked}
                                onChange={(e) => setEditing((prev) => prev ? { ...prev, isBlocked: e.target.checked } : prev)}
                                className="w-3.5 h-3.5"
                              />
                              <label htmlFor={`blocked-${limit.id}`} className="text-xs text-muted-foreground">Block</label>
                              {editing.isBlocked && (
                                <input
                                  type="text"
                                  className="h-7 rounded-md border border-border bg-background px-2 text-xs w-40"
                                  placeholder="Reason…"
                                  value={editing.blockedReason}
                                  onChange={(e) => setEditing((prev) => prev ? { ...prev, blockedReason: e.target.value } : prev)}
                                />
                              )}
                            </div>
                          ) : (
                            limit.isBlocked ? (
                              <Badge className="bg-red-50 text-red-700 border-red-200 text-[11px]">
                                <Ban className="w-3 h-3 mr-1" /> Blocked
                              </Badge>
                            ) : (
                              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]">
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Active
                              </Badge>
                            )
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {new Date(limit.updatedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          {isEditingThis ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={saveEdit}
                                className="flex items-center gap-1 h-7 px-2 rounded-md bg-primary text-primary-foreground text-xs hover:bg-primary/90 disabled:opacity-50"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="flex items-center gap-1 h-7 px-2 rounded-md bg-muted text-muted-foreground text-xs hover:text-foreground"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEdit(limit)}
                              className="flex items-center gap-1 h-7 px-2 rounded-md bg-muted text-muted-foreground text-xs hover:text-foreground hover:bg-muted/80 transition-colors"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
