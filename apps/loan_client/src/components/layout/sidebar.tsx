import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import {
  LayoutDashboard,
  Wallet,
  FilePlus,
  ClipboardList,
  User,
  LogOut,
  HelpCircle,
  CheckSquare,
  type LucideIcon,
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  color: string;
}

const navItems: NavItem[] = [
  { label: 'Overview', href: '/', icon: LayoutDashboard, color: 'bg-[#2B4B7C]/10 text-[#2B4B7C]' },
  { label: 'My Loans', href: '/my-loans', icon: Wallet, color: 'bg-[#3B7BBF]/10 text-[#3B7BBF]' },
  { label: 'Check Discounting', href: '/check-discounting', icon: CheckSquare, color: 'bg-[#7AB541]/15 text-[#7AB541]' },
  { label: 'New Application', href: '/apply', icon: FilePlus, color: 'bg-[#7AB541]/15 text-[#7AB541]' },

  { label: 'Application Status', href: '/my-applications', icon: ClipboardList, color: 'bg-[#2B4B7C]/10 text-[#2B4B7C]' },

  { label: 'My Profile', href: '/profile', icon: User, color: 'bg-[#3B7BBF]/10 text-[#3B7BBF]' },
];

export function Sidebar() { 
  const { pathname } = useLocation();
  const { logout } = useAuth();

  return (
    <aside className="hidden lg:flex w-[260px] flex-col bg-card border-r border-border">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <img src="/oakwood-logo.png" alt="Oakwood Financial" className="h-11 w-auto" />
      </div>

      <Separator className="bg-border mx-5" />

      {/* Nav */}
      <nav className="flex-1 px-4 py-5">
        <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Navigation
        </p>
        <ul className="flex flex-col gap-0.5">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200',
                    isActive
                      ? 'bg-primary/10 text-primary shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  <div className={cn('flex items-center justify-center w-8 h-8 rounded-xl shrink-0', item.color)}>
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-4 pb-5">
        <Separator className="bg-border mb-4" />

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all duration-200"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-destructive/10 text-destructive">
            <LogOut className="w-4 h-4" strokeWidth={2} />
          </div>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
