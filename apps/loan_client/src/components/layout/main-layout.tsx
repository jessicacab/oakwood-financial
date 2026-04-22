import { useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Wallet,
  FilePlus,
  ClipboardList,
  User,
  LogOut,
  HelpCircle,
  Menu,
  X,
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
  { label: 'Overview',           href: '/',                    icon: LayoutDashboard, color: 'bg-[#2B4B7C]/10 text-[#2B4B7C]' },
  { label: 'My Loans',           href: '/my-loans',            icon: Wallet,          color: 'bg-[#3B7BBF]/10 text-[#3B7BBF]' },
  { label: 'New Application',    href: '/apply',               icon: FilePlus,        color: 'bg-[#7AB541]/15 text-[#7AB541]' },
  { label: 'Application Status', href: '/my-applications',     icon: ClipboardList,   color: 'bg-[#2B4B7C]/10 text-[#2B4B7C]' },
  { label: 'My Profile',         href: '/profile',             icon: User,            color: 'bg-[#3B7BBF]/10 text-[#3B7BBF]' },
];

const pageTitles: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Dashboard',
    description: 'Welcome back. Here is your financial summary.',
  },
  '/my-applications': {
    title: 'Application Status',
    description: 'Track the progress of your loan applications.',
  },
  '/apply': {
    title: 'New Application',
    description: 'Submit a new personal loan request.',
  },
  '/my-loans': {
    title: 'My Loans',
    description: 'View and manage your active and past loans.',
  },
  '/profile': {
    title: 'My Profile',
    description: 'View and manage your personal information.',
  },
};

export function MainLayout() {
  const { pathname } = useLocation();
  const { logout, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentPage =
    pageTitles[pathname] ??
    Object.entries(pageTitles).find(([key]) => key !== '/' && pathname.startsWith(key))?.[1] ??
    { title: 'Dashboard', description: '' };

  const welcomeDescription =
    pathname === '/'
      ? `Welcome back, ${user?.name?.split(' ')[0] ?? 'there'}. Here is your financial summary.`
      : currentPage.description;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          'lg:hidden fixed inset-y-0 left-0 z-50 w-65 flex flex-col bg-card border-r border-border transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="px-5 pt-6 pb-5 flex items-center justify-between">
          <img src="/oakwood-logo.png" alt="Oakwood Financial" className="h-10 w-auto" />
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <Separator className="bg-border" />
        <nav className="flex-1 p-4">
          <ul className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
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
        <div className="p-4">
          <Separator className="bg-border mb-4" />
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#2B4B7C]/10 text-[#2B4B7C]">
              <HelpCircle className="w-4 h-4" strokeWidth={2} />
            </div>
            <span>Support</span>
          </button>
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

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-card border-b border-border shrink-0">
          <img src="/oakwood-logo.png" alt="Oakwood Financial" className="h-9 w-auto" />
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Desktop header */}
        <header className="hidden lg:flex items-center justify-between px-8 h-[60px] bg-card border-b border-border shrink-0">
          <div>
            <h2 className="text-[17px] font-semibold text-foreground tracking-tight font-serif leading-none">
              {currentPage.title}
            </h2>
            <p className="text-[12px] text-muted-foreground mt-1">{welcomeDescription}</p>
          </div>
          <Header />
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto relative">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-20 left-0 w-[400px] h-[400px] rounded-full bg-primary/3 -translate-x-1/2" />
            <div className="absolute bottom-40 right-0 w-[350px] h-[350px] rounded-full bg-primary/2 translate-x-1/2" />
            <div className="absolute top-1/2 left-1/3 w-62.5 h-62.5 rounded-full bg-primary/1.5" />
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-primary/20 via-primary/5 to-transparent" />
          </div>

          <div className="relative z-10 p-5 lg:p-8 max-w-300">
            {/* Mobile title */}
            <div className="lg:hidden mb-5">
              <h2 className="text-[17px] font-semibold text-foreground font-serif">{currentPage.title}</h2>
              <p className="text-[12px] text-muted-foreground mt-0.5">{welcomeDescription}</p>
            </div>

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
