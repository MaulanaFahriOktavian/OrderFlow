import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '@features/auth/pages/LoginPage';
import { RegisterPage } from '@features/auth/pages/RegisterPage';
import { DashboardPage } from '@features/dashboard/pages/DashboardPage';
import { CustomerListPage } from '@features/customers/pages/CustomerListPage';
import { CustomerDetailPage } from '@features/customers/pages/CustomerDetailPage';
import { OrderListPage } from '@features/orders/pages/OrderListPage';
import { CreateOrderPage } from '@features/orders/pages/CreateOrderPage';
import { EditOrderPage } from '@features/orders/pages/EditOrderPage';
import { OrderDetailPage } from '@features/orders/pages/OrderDetailPage';
import { ProductionQueuePage } from '@features/production/pages/ProductionQueuePage';
import { AppLayout } from '@shared/components/layout/AppLayout';
import { AuthLayout } from '@shared/components/layout/AuthLayout';
import { ToastContainer } from '@shared/components/ui/Toast';

export function AppRoutes() {
  return (
    <>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/customers" element={<CustomerListPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />

            <Route path="/orders" element={<OrderListPage />} />
            <Route path="/orders/create" element={<CreateOrderPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/orders/:id/edit" element={<EditOrderPage />} />

            <Route path="/production" element={<ProductionQueuePage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <ToastContainer />
    </>
  );
}
