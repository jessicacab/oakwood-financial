import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  Shield,
  LogOut,
  Landmark,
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
  { label: 'Dashboard', href: '/', icon: LayoutDashboard, color: 'bg-[#2B4B7C]/10 text-[#2B4B7C]' },
  { label: 'Users', href: '/users', icon: Users, color: 'bg-[#3B7BBF]/10 text-[#3B7BBF]' },
  { label: 'Applications', href: '/loan-applications', icon: FileText, color: 'bg-[#7AB541]/15 text-[#7AB541]' },
  { label: 'Loans', href: '/user-loans', icon: Landmark, color: 'bg-violet-500/10 text-violet-600' },
  { label: 'Check Discounting', href: '/check-discounting', icon: CheckSquare, color: 'bg-emerald-500/10 text-emerald-600' },
  { label: 'Products', href: '/loan-products', icon: Package, color: 'bg-slate-500/10 text-slate-600' },

];

export function Sidebar() {
  const { pathname } = useLocation();
  const { logout } = useAuth();

  return (
    <aside className="hidden lg:flex w-[260px] flex-col bg-white border-r border-border">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-2">
          <img src="/images/oakwood-logo.png" alt="Oakwood Financial" className="h-11 w-auto" />
        </div>
        <div className="flex items-center gap-2 mt-3 px-1">
          <Shield className="w-5 h-5 text-[#2B4B7C]" />
          <span className="text-[13px] font-semibold text-[#2B4B7C] uppercase tracking-wider">Admin Panel</span>
        </div>
      </div>

      <Separator className="mx-5" />

      {/* Nav */}
      <nav className="flex-1 px-4 py-5">
        <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Management
        </p>
        <ul className="flex flex-col gap-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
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
        <Separator className="mb-4" />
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
