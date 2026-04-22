import { useState } from 'react';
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
import { Ban, ShieldCheck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { USER_KEYS } from '@/hooks/use-users';

interface Props {
  banned: boolean;
  userName: string;
  onToggle: (banned: boolean) => void;
  userId: string;
}

export function BanUserDialog({ banned, userId, userName, onToggle }: Props) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  async function handleConfirm() {
    if (!banned) {
      await authClient.admin.banUser({
        userId: userId, // required
        banReason: "Spamming",
        banExpiresIn: 60 * 60 * 24 * 7,
      }, {
        onSuccess() {
          toast.success(`User ${banned ? 'unbanned' : 'banned'} successfully`);
          onToggle(!banned);
          setOpen(false);
          queryClient.invalidateQueries({ queryKey: USER_KEYS.byId(userId) });
        },
        onError(error) {
          console.error(`Failed to ${banned ? 'unban' : 'ban'} user:`, error);
          onToggle(!banned);
          setOpen(false);
        }
      });
    }
    else {
      await authClient.admin.unbanUser({
        userId: userId, // required
      }, {
        onSuccess() {
          toast.success(`User ${banned ? 'unbanned' : 'banned'} successfully`);
          onToggle(!banned);
          setOpen(false);
          queryClient.invalidateQueries({ queryKey: USER_KEYS.byId(userId) });
        },
        onError(error) {
          console.error(`Failed to ${banned ? 'unban' : 'ban'} user:`, error);
          onToggle(!banned);
          setOpen(false);

        }
      });
    }
  }



  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`h-8 text-[12px] gap-1.5 ${banned
            ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
            : 'border-red-200 text-red-600 bg-red-50 hover:bg-red-100'
            }`}
        >
          {banned ? (
            <ShieldCheck className="w-3.5 h-3.5" />
          ) : (
            <Ban className="w-3.5 h-3.5" />
          )}
          {banned ? 'Unban User' : 'Ban User'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {banned ? 'Unban User' : 'Ban User'}
          </DialogTitle>
          <DialogDescription>
            {banned
              ? `Restore access for ${userName}. They will be able to sign in and use the platform again.`
              : `Ban ${userName} from the platform. They will be immediately signed out and unable to log in.`}
          </DialogDescription>
        </DialogHeader>

        <div className={`rounded-xl p-4 text-[13px] border ${banned
          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
          : 'bg-red-50 text-red-700 border-red-100'
          }`}>
          {banned
            ? '✓ This user will regain full access to their account.'
            : '⚠️ This action takes effect immediately. All active sessions will be terminated.'}
        </div>

        <DialogFooter>
          <Button
            size="sm"
            variant={banned ? 'default' : 'destructive'}
            onClick={handleConfirm}
          >
            {banned ? 'Confirm Unban' : 'Confirm Ban'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
