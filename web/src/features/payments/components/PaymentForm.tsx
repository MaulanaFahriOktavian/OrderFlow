import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';

const paymentSchema = z.object({
  type: z.enum(['down_payment', 'installment', 'final', 'refund']),
  amount: z.preprocess(
    (val) => (val === '' || val === undefined ? undefined : Number(val)),
    z.number().min(1, 'Jumlah minimal 1')
  ),
  payment_method: z.enum(['cash', 'transfer', 'qris', 'card', 'ewallet', 'other']),
  reference_number: z.string().max(100).optional(),
  paid_at: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

interface PaymentFormProps {
  onSubmit: (data: PaymentFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function PaymentForm({ onSubmit, onCancel, isPending }: PaymentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema) as any,
    defaultValues: {
      type: 'down_payment',
      payment_method: 'transfer',
      paid_at: new Date().toISOString().split('T')[0],
    },
  });

  const handleFormSubmit = (data: PaymentFormValues) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
  {/* FIELD 1: Jenis Pembayaran - WAJIB */}
  <Select
    label="Jenis Pembayaran"
    options={[
      { value: 'down_payment', label: 'Uang Muka (DP)' },
      { value: 'installment', label: 'Cicilan' },
      { value: 'final', label: 'Pelunasan' },
      { value: 'refund', label: 'Refund' },
    ]}
    error={errors.type?.message}
    required
    {...register('type')}
  />

  {/* FIELD 2: Jumlah - WAJIB */}
  <Input
    label="Jumlah (Rp)"
    type="number"
    placeholder="0"
    error={errors.amount?.message}
    required
    {...register('amount')}
  />

  {/* FIELD 3: Metode Pembayaran */}
  <Select
    label="Metode Pembayaran"
    options={[
      { value: 'cash', label: 'Tunai' },
      { value: 'transfer', label: 'Transfer Bank' },
      { value: 'qris', label: 'QRIS' },
      { value: 'card', label: 'Kartu Kredit/Debit' },
      { value: 'ewallet', label: 'E-Wallet' },
      { value: 'other', label: 'Lainnya' },
    ]}
    error={errors.payment_method?.message}
    required
    {...register('payment_method')}
  />

  {/* FIELD 4: Nomor Referensi */}
  <Input
    label="Nomor Referensi"
    placeholder="Contoh: BCA-1234567890"
    error={errors.reference_number?.message}
    {...register('reference_number')}
  />

  {/* FIELD 5: Tanggal Bayar */}
  <Input
    label="Tanggal Bayar"
    type="date"
    error={errors.paid_at?.message}
    {...register('paid_at')}
  />

  {/* FIELD 6: Catatan */}
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-1.5">
      Catatan (opsional)
    </label>
    <textarea
      className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
      rows={2}
      placeholder="Catatan tambahan..."
      {...register('notes')}
    />
  </div>

  {/* Tombol */}
  <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
    <Button type="button" variant="secondary" onClick={onCancel}>
      Batal
    </Button>
    <Button type="submit" disabled={isPending}>
      {isPending ? 'Menyimpan...' : 'Simpan Pembayaran'}
    </Button>
  </div>
</form>
  );
}