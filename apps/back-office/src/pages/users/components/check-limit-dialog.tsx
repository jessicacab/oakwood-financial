import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSetCheckLimit, useCheckUserLimit } from '@/hooks/use-check-discounting';
import { useQueryClient } from '@tanstack/react-query';
import { CHECK_ADMIN_KEYS } from '@/hooks/use-check-discounting';
import { SlidersHorizontal } from 'lucide-react';

interface Props {
  userId: string;
}

export function CheckLimitDialog({ userId }: Props) {
  const [open, setOpen] = useState(false);
  const { data: limit } = useCheckUserLimit(userId);
  const { mutate: setLimit, isPending } = useSetCheckLimit();
  const qc = useQueryClient();

  const [maxLimit, setMaxLimit] = useState('');
  const [currency, setCurrency] = useState('ILS');
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');

  // Pre-populate when dialog opens and limit is loaded
  useEffect(() => {
    if (open && limit) {
      setMaxLimit(String(limit.maxLimit));
      setCurrency(limit.currency);
      setIsBlocked(limit.isBlocked);
      setBlockedReason(limit.blockedReason ?? '');
    }
  }, [open, limit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(maxLimit);
    if (isNaN(parsed) || parsed < 0) return;
    setLimit(
      {
        userId,
        maxLimit: parsed,
        currency,
        isBlocked,
        blockedReason: blockedReason || undefined,
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.userLimit(userId) });
          qc.invalidateQueries({ queryKey: CHECK_ADMIN_KEYS.byUser(userId) });
          setOpen(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 text-[12px] gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Edit Limit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Check Discounting Limit</DialogTitle>
          <DialogDescription>
            Set the maximum check discounting limit for this customer.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-1">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label htmlFor="maxLimit" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
                Max Limit
              </Label>
              <Input
                id="maxLimit"
                type="number"
                min="0"
                step="100"
                value={maxLimit}
                onChange={(e) => setMaxLimit(e.target.value)}
                placeholder="e.g. 10000"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="currency" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
                Currency
              </Label>
              <Input
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                maxLength={3}
                placeholder="ILS"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              type="checkbox"
              id="isBlocked"
              checked={isBlocked}
              onChange={(e) => setIsBlocked(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-red-600 cursor-pointer"
            />
            <Label htmlFor="isBlocked" className="text-sm cursor-pointer">
              Block this customer from submitting requests
            </Label>
          </div>

          {isBlocked && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="blockedReason" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
                Block Reason
              </Label>
              <Input
                id="blockedReason"
                value={blockedReason}
                onChange={(e) => setBlockedReason(e.target.value)}
                placeholder="e.g. High risk profile"
              />
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending} className="bg-[#3B7BBF] hover:bg-[#2B4B7C]">
              {isPending ? 'Saving…' : 'Save Limit'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
