import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { OrderForm } from '../components/OrderForm';
import { useToast } from '@shared/components/ui/Toast';
import type { CreateOrderRequest } from '../api/orderTypes';

export function EditOrderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.get(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: CreateOrderRequest) => orderApi.update(id!, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Order berhasil diperbarui', `Nomor: ${updated.number}`);
      navigate(`/orders/${updated.id}`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message ?? error.response?.data?.error?.message ?? 'Gagal memperbarui order';
      toast.error('Gagal memperbarui order', message);
    },
  });

  if (isLoading) {
    return <div className="p-6 text-slate-500">Memuat...</div>;
  }

  if (!order) {
    return <div className="p-6 text-red-600">Order tidak ditemukan</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(`/orders/${order.id}`)}
          className="p-2 hover:bg-slate-100 rounded-md"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Edit Order {order.number}</h1>
          <p className="text-sm text-slate-500 mt-1">Perbarui detail pesanan</p>
        </div>
      </div>

      <OrderForm
        initialData={order}
        onSubmit={(payload) => updateMutation.mutate(payload)}
        onCancel={() => navigate(`/orders/${order.id}`)}
        isPending={updateMutation.isPending}
      />
    </div>
  );
}
