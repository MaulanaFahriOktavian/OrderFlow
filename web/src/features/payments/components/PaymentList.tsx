import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, CreditCard } from 'lucide-react';
import { paymentApi } from '../api/paymentApi';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { Badge } from '@shared/components/ui/Badge';
import { PaymentForm, PaymentFormValues } from './PaymentForm';
import { useToast } from '@shared/components/ui/Toast';
import { formatCurrency, formatDateTime } from '@shared/lib/formatters';
import type { Payment } from '../api/paymentTypes';

interface PaymentListProps {
  orderId: string;
}

export function PaymentList({ orderId }: PaymentListProps) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [deletingPayment, setDeletingPayment] = useState<Payment | null>(null);

  const { data: payments, isLoading } = useQuery({
    queryKey: ['payments', orderId],
    queryFn: () => paymentApi.list(orderId),
  });

  const createMutation = useMutation({
    mutationFn: (data: PaymentFormValues) => paymentApi.create(orderId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', orderId] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      setCreateOpen(false);
      toast.success('Pembayaran berhasil dicatat');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal mencatat pembayaran';
      toast.error('Gagal', message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: paymentApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', orderId] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      setDeletingPayment(null);
      toast.success('Pembayaran dihapus');
    },
  });

  const getTypeVariant = (type: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
    const map: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
      down_payment: 'primary',
      installment: 'warning',
      final: 'success',
      refund: 'danger',
    };
    return map[type] ?? 'default';
  };

  if (isLoading) {
    return <div className="text-sm text-slate-500">Memuat pembayaran...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">Pembayaran</h2>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" />
          Catat Pembayaran
        </Button>
      </div>

      {!payments || payments.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-slate-200 rounded-lg">
          <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">Belum ada pembayaran dicatat</p>
        </div>
      ) : (
        <div className="space-y-2">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex items-start justify-between p-3 border border-slate-200 rounded-lg hover:border-slate-300"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-slate-500">{payment.number}</span>
                  <Badge variant={getTypeVariant(payment.type)}>{payment.type_label}</Badge>
                </div>
                <div className="text-sm text-slate-700">
                  {payment.method_label}
                  {payment.reference_number && (
                    <span className="text-slate-500"> • Ref: {payment.reference_number}</span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {formatDateTime(payment.paid_at)} • Dicatat oleh {payment.recorder.name}
                </div>
                {payment.notes && (
                  <div className="text-xs text-slate-500 mt-1 italic">"{payment.notes}"</div>
                )}
              </div>
              <div className="flex items-start gap-3">
                <div className="text-right">
                  <div className="font-bold text-slate-900">
                    {formatCurrency(payment.amount)}
                  </div>
                </div>
                <button
                  onClick={() => setDeletingPayment(payment)}
                  className="p-1.5 hover:bg-red-50 rounded"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Catat Pembayaran"
      >
        <PaymentForm
          onSubmit={(data) => createMutation.mutate(data)}
          onCancel={() => setCreateOpen(false)}
          isPending={createMutation.isPending}
        />
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deletingPayment}
        onClose={() => setDeletingPayment(null)}
        title="Hapus Pembayaran"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingPayment(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => deletingPayment && deleteMutation.mutate(deletingPayment.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </Button>
          </>
        }
      >
        {deletingPayment && (
          <div>
            <p className="text-sm text-slate-600 mb-2">
              Hapus pembayaran <strong>{deletingPayment.number}</strong> sebesar{' '}
              <strong>{formatCurrency(deletingPayment.amount)}</strong>?
            </p>
            <p className="text-xs text-slate-500">
              Total terbayar di order akan otomatis disesuaikan.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}