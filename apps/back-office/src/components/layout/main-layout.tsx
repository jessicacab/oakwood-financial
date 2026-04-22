import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';

const pageTitles: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Admin Dashboard',
    description: 'Overview of loan applications and user management.',
  },
  '/users': {
    title: 'User Management',
    description: 'View and manage all registered customers.',
  },
  '/loan-applications': {
    title: 'Loan Applications',
    description: 'Review and process loan applications.',
  },
  '/loan-products': {
    title: 'Loan Products',
    description: 'Configure loan parameters and system settings.',
  },
  '/user-loans': {
    title: 'User Loans',
    description: 'View and manage active and disbursed loans.',
  },
};

export function MainLayout() {
  const { pathname } = useLocation();
  const currentPage = pageTitles[pathname] || { title: 'Dashboard', description: '' };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop Header */}
        <header className="hidden lg:flex items-center justify-between px-8 h-[60px] bg-white border-b border-border shrink-0">
          <div>
            <h2 className="text-[17px] font-semibold text-foreground tracking-tight font-serif leading-none">
              {currentPage.title}
            </h2>
            <p className="text-[12px] text-muted-foreground mt-1">
              {currentPage.description}
            </p>
          </div>
          <Header />
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto relative">
          {/* Background Decorative Elements */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-20 left-0 w-[400px] h-[400px] rounded-full bg-primary/[0.03] -translate-x-1/2" />
            <div className="absolute bottom-40 right-0 w-[350px] h-[350px] rounded-full bg-primary/[0.02] translate-x-1/2" />
            <div className="absolute top-1/2 left-1/3 w-[250px] h-[250px] rounded-full bg-primary/[0.015]" />
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-primary/20 via-primary/5 to-transparent" />
          </div>

          <div className="relative z-10 p-5 lg:p-8 max-w-[1400px]">
            {/* Mobile title */}
            <div className="lg:hidden mb-5">
              <h2 className="text-[17px] font-semibold text-foreground font-serif">
                {currentPage.title}
              </h2>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                {currentPage.description}
              </p>
            </div>

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
