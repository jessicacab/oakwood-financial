import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Shield } from 'lucide-react';

export function Header() {
  const { user } = useAuth();
  
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.email
    ? user.email.substring(0, 2).toUpperCase()
    : 'AD';

  const displayName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.email ?? 'Admin User';

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2.5">
        <Avatar className="w-7 h-7">
          <AvatarFallback className="bg-[#2B4B7C]/10 text-[#2B4B7C] text-[10px] font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="hidden xl:block">
          <div className="flex items-center gap-1.5">
            <p className="text-[13px] font-medium text-foreground leading-none">
              {displayName}
            </p>
            <Shield className="w-3 h-3 text-[#2B4B7C]" />
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Administrator
          </p>
        </div>
      </div>
    </div>
  );
}
