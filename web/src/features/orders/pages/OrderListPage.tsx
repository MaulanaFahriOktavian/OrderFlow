import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, ClipboardList, Trash2, AlertCircle } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { EmptyState } from '@shared/components/ui/EmptyState';
import {
  Badge,
  getOrderStatusVariant,
  getOrderStatusLabel,
  getPriorityVariant,
  getPriorityLabel,
} from '@shared/components/ui/Badge';
import { useToast } from '@shared/components/ui/Toast';
import { formatCurrency, formatDate } from '@shared/lib/formatters';
import { clsx } from 'clsx';

export function OrderListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') ?? '');
  const [deletingOrder, setDeletingOrder] = useState<string | null>(null);

  useEffect(() => {
    setStatusFilter(searchParams.get('status') ?? '');
  }, [searchParams]);

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    if (value) {
      setSearchParams({ status: value });
    } else {
      setSearchParams({});
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ['orders', search, statusFilter],
    queryFn: () => orderApi.list({ search, status: statusFilter || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: orderApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setDeletingOrder(null);
      toast.success('Order berhasil dihapus');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal menghapus order';
      toast.error('Gagal menghapus', message);
      setDeletingOrder(null);
    },
  });

  const orders = data?.data ?? [];

  const statusTabs = [
    { value: '', label: 'Semua' },
    { value: 'draft', label: 'Draft' },
    { value: 'confirmed', label: 'Dikonfirmasi' },
    { value: 'in_production', label: 'Produksi' },
    { value: 'ready', label: 'Siap' },
    { value: 'completed', label: 'Selesai' },
    { value: 'overdue', label: 'Terlambat' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola semua pesanan</p>
        </div>
        <Button onClick={() => navigate('/orders/create')}>
          <Plus className="w-4 h-4" />
          Buat Order
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nomor order, judul, atau pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleStatusChange(tab.value)}
            className={clsx(
              'px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors',
              statusFilter === tab.value
                ? 'bg-primary-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-slate-500">
          Memuat data...
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={search || statusFilter ? 'Tidak ada hasil' : 'Belum ada order'}
          description={
            search || statusFilter
              ? 'Coba ubah filter atau kata kunci pencarian'
              : 'Buat order pertama Anda untuk mulai mengelola pesanan'
          }
          actionLabel={!search && !statusFilter ? 'Buat Order' : undefined}
          onAction={!search && !statusFilter ? () => navigate('/orders/create') : undefined}
        />
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">No. Order</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Pelanggan</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Produk</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Prioritas</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 uppercase">Total</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Deadline</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-slate-50 cursor-pointer"
                  onClick={() => navigate(`/orders/${order.id}`)}
                >
                  <td className="px-4 py-3">
                    <div className="font-mono text-sm font-medium text-slate-900">{order.number}</div>
                    <div className="text-xs text-slate-500 truncate max-w-[200px]">{order.title}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{order.customer.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{order.product_type}</td>
                  <td className="px-4 py-3">
                    <Badge variant={getOrderStatusVariant(order.status)}>
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getPriorityVariant(order.priority)}>
                      {getPriorityLabel(order.priority)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900 text-right font-medium">
                    {formatCurrency(order.total_price)}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {order.due_date ? (
                      <div className={clsx(
                        'flex items-center gap-1',
                        order.is_overdue && 'text-red-600 font-medium'
                      )}>
                        {order.is_overdue && <AlertCircle className="w-3.5 h-3.5" />}
                        {formatDate(order.due_date)}
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div onClick={(e) => e.stopPropagation()}>
                      {order.status === 'draft' && (
                        <button
                          onClick={() => setDeletingOrder(order.id)}
                          className="p-1.5 hover:bg-red-50 rounded"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={!!deletingOrder}
        onClose={() => setDeletingOrder(null)}
        title="Hapus Order"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingOrder(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => deletingOrder && deleteMutation.mutate(deletingOrder)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Apakah Anda yakin ingin menghapus order ini? Tindakan ini tidak bisa dibatalkan.
        </p>
      </Modal>
    </div>
  );
}
