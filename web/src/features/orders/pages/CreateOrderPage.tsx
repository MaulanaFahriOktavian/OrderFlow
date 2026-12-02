import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { OrderForm } from '../components/OrderForm';
import { useToast } from '@shared/components/ui/Toast';
import type { CreateOrderRequest } from '../api/orderTypes';

export function CreateOrderPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const toast = useToast();
  const initialCustomerId = (location.state as { customerId?: string })?.customerId;

  const createMutation = useMutation({
    mutationFn: (payload: CreateOrderRequest) => orderApi.create(payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Order berhasil dibuat', `Nomor: ${order.number}`);
      navigate(`/orders/${order.id}`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message ?? error.response?.data?.error?.message ?? 'Gagal membuat order';
      toast.error('Gagal membuat order', message);
    },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/orders')}
          className="p-2 hover:bg-slate-100 rounded-md"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buat Order Baru</h1>
          <p className="text-sm text-slate-500 mt-1">Isi detail pesanan baru</p>
        </div>
      </div>

      <OrderForm
        initialCustomerId={initialCustomerId}
        onSubmit={(payload) => createMutation.mutate(payload)}
        onCancel={() => navigate('/orders')}
        isPending={createMutation.isPending}
      />
    </div>
  );
}
