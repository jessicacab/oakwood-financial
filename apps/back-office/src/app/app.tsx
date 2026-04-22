import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout/main-layout';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { LoginPage } from '@/pages/public/login';
import { TwoFactorChallengePage } from '@/pages/public/two-factor-challenge';
import { DashboardPage } from '@/pages/dashboard';
import { UsersPage } from '@/pages/users';
import { UserDetailPage } from '@/pages/users/detail';
import { LoanApplicationsPage } from '@/pages/loan-applications';
import { LoanApplicationDetailPage } from '@/pages/loan-applications/detail';
import { LoanProductsPage } from '@/pages/loan-products';
import { UserLoansPage } from '@/pages/user-loans';
import { UserLoanDetailPage } from '@/pages/user-loans/detail';
import { CheckDiscountingAdminPage } from '@/pages/check-discounting';
import { CheckDiscountingDetailPage } from '@/pages/check-discounting/detail';
import { CheckDiscountingLimitsPage } from '@/pages/check-discounting/limits';

export function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/two-factor-challenge" element={<TwoFactorChallengePage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />
          <Route path="/loan-applications" element={<LoanApplicationsPage />} />
          <Route path="/loan-applications/:id" element={<LoanApplicationDetailPage />} />
          <Route path="/loan-products" element={<LoanProductsPage />} />
          <Route path="/user-loans" element={<UserLoansPage />} />
          <Route path="/user-loans/:id" element={<UserLoanDetailPage />} />
          <Route path="/check-discounting" element={<CheckDiscountingAdminPage />} />
          <Route path="/check-discounting/limits" element={<CheckDiscountingLimitsPage />} />
          <Route path="/check-discounting/:id" element={<CheckDiscountingDetailPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
