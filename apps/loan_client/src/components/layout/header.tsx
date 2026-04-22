import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bell } from 'lucide-react';

export function Header() {
  const { user } = useAuth();

  const initials =
    user?.firstName && user?.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`
      : user?.email
      ? user.email.substring(0, 2).toUpperCase()
      : 'CL';

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.email ?? 'Client';

  return (
    <div className="flex items-center gap-4">
      {/* Notification bell */}
      <button
        className="relative p-1.5 rounded-md hover:bg-muted transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-4.5 h-4.5 text-muted-foreground" strokeWidth={1.5} />
        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-primary" />
      </button>

      {/* Divider */}
      <div className="h-5 w-px bg-border" />

      {/* User */}
      <Link to="/profile" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
        <Avatar className="w-7 h-7">
          <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="hidden xl:block">
          <p className="text-[13px] font-medium text-foreground leading-none">{displayName}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Personal Account</p>
        </div>
      </Link>
    </div>
  );
}
