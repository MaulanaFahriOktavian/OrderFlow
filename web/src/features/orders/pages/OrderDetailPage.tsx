import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  User,
  Package,
  FileText,
  AlertCircle,
  Clock,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { productionApi } from '@features/production/api/productionApi';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { Select } from '@shared/components/ui/Select';
import { DesignList } from '@features/designs/components/DesignList';
import { PaymentList } from '@features/payments/components/PaymentList';
import { TrackingLink } from '../components/TrackingLink';
import { InvoiceButton } from '../components/InvoiceButton';
import {
  Badge,
  getOrderStatusVariant,
  getOrderStatusLabel,
  getPriorityVariant,
  getPriorityLabel,
} from '@shared/components/ui/Badge';
import { useToast } from '@shared/components/ui/Toast';
import { formatCurrency, formatDate, formatDateTime } from '@shared/lib/formatters';
import { clsx } from 'clsx';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [cancelReason, setCancelReason] = useState('');

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.get(id!),
    enabled: !!id,
  });

  const { data: productionLogs } = useQuery({
    queryKey: ['production-logs', id],
    queryFn: () => productionApi.logs(id!),
    enabled: !!id,
  });

  const changeStatusMutation = useMutation({
    mutationFn: ({ status, reason }: { status: string; reason?: string }) =>
      orderApi.changeStatus(id!, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      setStatusModalOpen(false);
      setNewStatus('');
      setCancelReason('');
      toast.success('Status order berhasil diubah');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal mengubah status';
      toast.error('Gagal', message);
    },
  });

  if (isLoading) {
    return <div className="p-6 text-slate-500">Memuat...</div>;
  }

  if (!order) {
    return <div className="p-6 text-red-600">Order tidak ditemukan</div>;
  }

  const statusOptions = [
    { value: 'confirmed', label: 'Dikonfirmasi' },
    { value: 'in_production', label: 'Dalam Produksi' },
    { value: 'ready', label: 'Siap' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Batalkan' },
  ].filter((opt) => {
    const transitions: Record<string, string[]> = {
      draft: ['confirmed', 'cancelled'],
      confirmed: ['in_production', 'cancelled'],
      in_production: ['ready', 'cancelled'],
      ready: ['completed', 'cancelled'],
    };
    return transitions[order.status]?.includes(opt.value);
  });

  const paymentStatusVariant =
    order.payment_status === 'paid'
      ? 'success'
      : order.payment_status === 'partially_paid'
      ? 'warning'
      : 'danger';

  const paymentStatusLabel =
    order.payment_status === 'paid'
      ? 'Lunas'
      : order.payment_status === 'partially_paid'
      ? 'Sebagian'
      : order.payment_status === 'refunded'
      ? 'Refund'
      : 'Belum Bayar';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <button
            onClick={() => navigate('/orders')}
            className="p-2 hover:bg-slate-100 rounded-md mt-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono text-sm text-slate-500">{order.number}</span>
              <Badge variant={getOrderStatusVariant(order.status)}>
                {getOrderStatusLabel(order.status)}
              </Badge>
              <Badge variant={getPriorityVariant(order.priority)}>
                {getPriorityLabel(order.priority)}
              </Badge>
              <Badge variant={paymentStatusVariant}>{paymentStatusLabel}</Badge>
              {order.is_overdue && (
                <Badge variant="danger">
                  <AlertCircle className="w-3 h-3" />
                  Terlambat
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{order.title}</h1>
            <p className="text-sm text-slate-500 mt-1">
              Dibuat {formatDate(order.created_at)} oleh {order.creator.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <InvoiceButton orderId={order.id} />
          {order.status !== 'completed' && order.status !== 'cancelled' && (
            <Button onClick={() => setStatusModalOpen(true)}>Ubah Status</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <User className="w-4 h-4" />
              Pelanggan
            </h2>
            <div className="space-y-1 text-sm">
              <div className="font-medium text-slate-900">{order.customer.name}</div>
              {order.customer.phone && (
                <div className="text-slate-600">{order.customer.phone}</div>
              )}
              {order.customer.company && (
                <div className="text-slate-600">{order.customer.company}</div>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Package className="w-4 h-4" />
              Item Order
            </h2>

            <div className="space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-900">{item.description}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {item.quantity} {item.unit} × {formatCurrency(item.unit_price)}
                    </div>
                  </div>
                  <div className="text-sm font-medium text-slate-900">
                    {formatCurrency(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 mt-3 border-t border-slate-200 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {parseFloat(order.discount) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Diskon</span>
                  <span>- {formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base pt-2 border-t border-slate-200">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-primary-600">
                  {formatCurrency(order.total_price)}
                </span>
              </div>
            </div>
          </div>

          {/* Design */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <DesignList orderId={order.id} />
          </div>

          {/* Payment */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <PaymentList orderId={order.id} />
          </div>

          {/* Tracking Link */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <TrackingLink orderId={order.id} />
          </div>

          {/* Notes */}
          {(order.notes || order.customer_notes) && (
            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
              {order.notes && (
                <div>
                  <h3 className="text-xs font-medium text-slate-500 uppercase mb-1">
                    Catatan Internal
                  </h3>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{order.notes}</p>
                </div>
              )}
              {order.customer_notes && (
                <div>
                  <h3 className="text-xs font-medium text-slate-500 uppercase mb-1">
                    Catatan untuk Pelanggan
                  </h3>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">
                    {order.customer_notes}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
            <h2 className="font-semibold text-slate-900">Detail</h2>

            <div className="flex items-start gap-3 text-sm">
              <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Jenis Produk</div>
                <div className="text-slate-900">{order.product_type}</div>
              </div>
            </div>

            {order.due_date && (
              <div className="flex items-start gap-3 text-sm">
                <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-500">Deadline</div>
                  <div
                    className={clsx(
                      'text-slate-900',
                      order.is_overdue && 'text-red-600 font-medium'
                    )}
                  >
                    {formatDate(order.due_date)}
                    {order.is_overdue && ' (Terlambat)'}
                  </div>
                </div>
              </div>
            )}

            {order.assignee && (
              <div className="flex items-start gap-3 text-sm">
                <User className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-500">Ditugaskan ke</div>
                  <div className="text-slate-900">{order.assignee.name}</div>
                </div>
              </div>
            )}
          </div>

          {/* Payment Summary */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Ringkasan Pembayaran
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total</span>
                <span className="font-medium">{formatCurrency(order.total_price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Terbayar</span>
                <span className="font-medium text-emerald-600">
                  {formatCurrency(order.paid_amount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="font-semibold">Sisa</span>
                <span className="font-bold text-slate-900">
                  {formatCurrency(order.remaining_amount)}
                </span>
              </div>
            </div>
          </div>

          {/* Production Logs */}
          {productionLogs && productionLogs.length > 0 && (
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-3">Riwayat Produksi</h2>
              <div className="space-y-3">
                {productionLogs.map((log: any) => (
                  <div key={log.id} className="flex gap-3 text-sm">
                    <div className="flex-shrink-0">
                      {log.to_status === 'in_production' ? (
                        <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                          <Clock className="w-4 h-4 text-amber-700" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900">
                        {log.to_status === 'in_production' ? 'Mulai Produksi' : 'Selesai Produksi'}
                      </div>
                      <div className="text-xs text-slate-500">
                        oleh {log.actor?.name} • {formatDateTime(log.created_at)}
                      </div>
                      {log.notes && (
                        <div className="text-xs text-slate-600 mt-1 italic">"{log.notes}"</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Change Status Modal */}
      <Modal
        isOpen={statusModalOpen}
        onClose={() => {
          setStatusModalOpen(false);
          setNewStatus('');
          setCancelReason('');
        }}
        title="Ubah Status Order"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setStatusModalOpen(false);
                setNewStatus('');
                setCancelReason('');
              }}
            >
              Batal
            </Button>
            <Button
              variant={newStatus === 'cancelled' ? 'danger' : 'primary'}
              onClick={() =>
                changeStatusMutation.mutate({
                  status: newStatus,
                  reason: newStatus === 'cancelled' ? cancelReason : undefined,
                })
              }
              disabled={!newStatus || changeStatusMutation.isPending}
            >
              {changeStatusMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Status Baru"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            options={statusOptions}
            placeholder="Pilih status"
            required
          />

          {newStatus === 'cancelled' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Alasan Pembatalan <span className="text-red-500">*</span>
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                rows={3}
                placeholder="Jelaskan alasan pembatalan..."
                required
              />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}