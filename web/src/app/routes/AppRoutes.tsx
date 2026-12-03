import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '@features/auth/pages/LoginPage';
import { RegisterPage } from '@features/auth/pages/RegisterPage';
import { DashboardPage } from '@features/dashboard/pages/DashboardPage';
import { CustomerListPage } from '@features/customers/pages/CustomerListPage';
import { CustomerDetailPage } from '@features/customers/pages/CustomerDetailPage';
import { OrderListPage } from '@features/orders/pages/OrderListPage';
import { CreateOrderPage } from '@features/orders/pages/CreateOrderPage';
import { OrderDetailPage } from '@features/orders/pages/OrderDetailPage';
import { ProductionQueuePage } from '@features/production/pages/ProductionQueuePage';
import { ReportsHubPage } from '@features/reports/pages/ReportsHubPage';
import { WorkspaceSettingsPage } from '@features/settings/pages/WorkspaceSettingsPage';
import { MembersSettingsPage } from '@features/settings/pages/MembersSettingsPage';
import { TrackingPage } from '@features/tracking/pages/TrackingPage';
import { AppLayout } from '@shared/components/layout/AppLayout';
import { AuthLayout } from '@shared/components/layout/AuthLayout';
import { ToastContainer } from '@shared/components/ui/Toast';

export function AppRoutes() {
  return (
    <>
      <Routes>
        {/* Public tracking */}
        <Route path="/track/:token" element={<TrackingPage />} />

        {/* Guest routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Customers */}
            <Route path="/customers" element={<CustomerListPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />

            {/* Orders */}
            <Route path="/orders" element={<OrderListPage />} />
            <Route path="/orders/create" element={<CreateOrderPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />

            {/* Production */}
            <Route path="/production" element={<ProductionQueuePage />} />

            {/* Reports */}
            <Route path="/reports" element={<ReportsHubPage />} />

            {/* Settings */}
            <Route path="/settings" element={<WorkspaceSettingsPage />} />
            <Route path="/settings/members" element={<MembersSettingsPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <ToastContainer />
    </>
  );
}