import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout/main-layout';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { LoginPage } from '@/pages/public/login';
import { RegisterPage } from '@/pages/public/register';
import { TwoFactorChallengePage } from '@/pages/public/two-factor-challenge';
import { DashboardPage } from '@/pages/dashboard';
import { MyApplicationsPage } from '@/pages/my-applications';
import { NewApplicationPage } from '@/pages/my-applications/new';
import { ApplicationDetailPage } from '@/pages/my-applications/detail';
import { MyLoansPage } from '@/pages/my-loans';
import { LoanDetailPage } from '@/pages/my-loans/detail';
import { ProfilePage } from '@/pages/profile';
import { CheckDiscountingPage } from '@/pages/check-discounting';
import { NewCheckRequestPage } from '@/pages/check-discounting/new';
import { CheckRequestDetailPage } from '@/pages/check-discounting/detail';

export function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/two-factor-challenge" element={<TwoFactorChallengePage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/my-applications" element={<MyApplicationsPage />} />
          <Route path="/apply" element={<NewApplicationPage />} />
          <Route path="/my-applications/:id" element={<ApplicationDetailPage />} />
          <Route path="/my-loans" element={<MyLoansPage />} />
          <Route path="/my-loans/:id" element={<LoanDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/check-discounting" element={<CheckDiscountingPage />} />
          <Route path="/check-discounting/new" element={<NewCheckRequestPage />} />
          <Route path="/check-discounting/:id" element={<CheckRequestDetailPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
