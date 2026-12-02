import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Factory, Play, CheckCircle2, AlertCircle, User, Calendar } from 'lucide-react';
import { productionApi } from '../api/productionApi';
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
import { formatDate, formatCurrency } from '@shared/lib/formatters';
import { clsx } from 'clsx';
import type { Order } from '@features/orders/api/orderTypes';

export function ProductionQueuePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [filter, setFilter] = useState<'all' | 'mine'>('all');
  const [startingOrder, setStartingOrder] = useState<Order | null>(null);
  const [completingOrder, setCompletingOrder] = useState<Order | null>(null);
  const [completeNotes, setCompleteNotes] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['production-queue', filter],
    queryFn: () =>
      productionApi.queue({
        status: 'confirmed,in_production,ready',
        assigned_to_me: filter === 'mine',
      }),
    refetchInterval: 30000,
  });

  const startMutation = useMutation({
    mutationFn: productionApi.start,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-queue'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setStartingOrder(null);
      toast.success('Produksi dimulai');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal memulai produksi';
      toast.error('Gagal', message);
    },
  });

  const completeMutation = useMutation({
    mutationFn: (orderId: string) => productionApi.complete(orderId, completeNotes || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-queue'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setCompletingOrder(null);
      setCompleteNotes('');
      toast.success('Produksi selesai');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal menyelesaikan produksi';
      toast.error('Gagal', message);
    },
  });

  const orders = data?.data ?? [];

  const readyCount = orders.filter((o) => o.status === 'confirmed').length;
  const inProgressCount = orders.filter((o) => o.status === 'in_production').length;
  const readyForDeliveryCount = orders.filter((o) => o.status === 'ready').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Antrean Produksi</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola pekerjaan produksi dari awal hingga selesai
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-xs font-medium text-blue-700 uppercase">Siap Mulai</div>
          <div className="text-3xl font-bold text-blue-900 mt-1">{readyCount}</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="text-xs font-medium text-amber-700 uppercase">Sedang Dikerjakan</div>
          <div className="text-3xl font-bold text-amber-900 mt-1">{inProgressCount}</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <div className="text-xs font-medium text-emerald-700 uppercase">Siap Delivery</div>
          <div className="text-3xl font-bold text-emerald-900 mt-1">{readyForDeliveryCount}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={clsx(
            'px-4 py-2 rounded-md text-sm font-medium transition-colors',
            filter === 'all'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          )}
        >
          Semua
        </button>
        <button
          onClick={() => setFilter('mine')}
          className={clsx(
            'px-4 py-2 rounded-md text-sm font-medium transition-colors',
            filter === 'mine'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          )}
        >
          Ditugaskan ke Saya
        </button>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-slate-500">
          Memuat antrean...
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Factory}
          title="Antrean kosong"
          description="Tidak ada order yang siap diproduksi saat ini"
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onStart={() => setStartingOrder(order)}
              onComplete={() => setCompletingOrder(order)}
              onView={() => navigate(`/orders/${order.id}`)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={!!startingOrder}
        onClose={() => setStartingOrder(null)}
        title="Mulai Produksi"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setStartingOrder(null)}>
              Batal
            </Button>
            <Button
              onClick={() => startingOrder && startMutation.mutate(startingOrder.id)}
              disabled={startMutation.isPending}
            >
              {startMutation.isPending ? 'Memulai...' : 'Mulai Produksi'}
            </Button>
          </>
        }
      >
        {startingOrder && (
          <div>
            <p className="text-sm text-slate-600 mb-3">
              Mulai produksi untuk order:
            </p>
            <div className="bg-slate-50 rounded-md p-3">
              <div className="font-mono text-sm text-slate-500">{startingOrder.number}</div>
              <div className="font-medium text-slate-900">{startingOrder.title}</div>
              <div className="text-sm text-slate-600 mt-1">{startingOrder.customer.name}</div>
            </div>
            <p className="text-sm text-slate-500 mt-3">
              Status akan berubah menjadi "Dalam Produksi".
            </p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!completingOrder}
        onClose={() => {
          setCompletingOrder(null);
          setCompleteNotes('');
        }}
        title="Selesai Produksi"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setCompletingOrder(null);
                setCompleteNotes('');
              }}
            >
              Batal
            </Button>
            <Button
              onClick={() => completingOrder && completeMutation.mutate(completingOrder.id)}
              disabled={completeMutation.isPending}
            >
              {completeMutation.isPending ? 'Menyimpan...' : 'Tandai Selesai'}
            </Button>
          </>
        }
      >
        {completingOrder && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Tandai order <strong>{completingOrder.number}</strong> sebagai selesai produksi?
            </p>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Catatan (opsional)
              </label>
              <textarea
                value={completeNotes}
                onChange={(e) => setCompleteNotes(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                rows={3}
                placeholder="Contoh: Sudah selesai, kualitas bagus, siap delivery..."
              />
            </div>

            <p className="text-xs text-slate-500">
              Status akan berubah menjadi "Siap" untuk tahap QC/delivery.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

interface OrderCardProps {
  order: Order;
  onStart: () => void;
  onComplete: () => void;
  onView: () => void;
}

function OrderCard({ order, onStart, onComplete, onView }: OrderCardProps) {
  return (
    <div
      className={clsx(
        'bg-white rounded-lg border p-4 hover:shadow-sm transition-shadow',
        order.is_overdue ? 'border-red-200' : 'border-slate-200'
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-mono text-sm text-slate-500">{order.number}</span>
            <Badge variant={getOrderStatusVariant(order.status)}>
              {getOrderStatusLabel(order.status)}
            </Badge>
            <Badge variant={getPriorityVariant(order.priority)}>
              {getPriorityLabel(order.priority)}
            </Badge>
            {order.is_overdue && (
              <Badge variant="danger">
                <AlertCircle className="w-3 h-3" />
                Terlambat
              </Badge>
            )}
          </div>

          <h3 className="font-semibold text-slate-900 truncate">{order.title}</h3>

          <div className="flex items-center gap-4 mt-2 text-sm text-slate-600 flex-wrap">
            <div className="flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {order.customer.name}
            </div>
            {order.due_date && (
              <div className={clsx(
                'flex items-center gap-1',
                order.is_overdue && 'text-red-600 font-medium'
              )}>
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(order.due_date)}
              </div>
            )}
            {order.assignee && (
              <div className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {order.assignee.name}
              </div>
            )}
          </div>

          <div className="text-sm text-slate-600 mt-1">
            {order.product_type} • {formatCurrency(order.total_price)}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button variant="ghost" size="sm" onClick={onView}>
            Detail
          </Button>

          {order.status === 'confirmed' && (
            <Button size="sm" onClick={onStart}>
              <Play className="w-4 h-4" />
              Mulai
            </Button>
          )}

          {order.status === 'in_production' && (
            <Button size="sm" onClick={onComplete}>
              <CheckCircle2 className="w-4 h-4" />
              Selesai
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
