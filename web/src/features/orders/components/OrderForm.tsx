import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2, Loader2, Check } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { customerApi } from '@features/customers/api/customerApi';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { formatCurrency } from '@shared/lib/formatters';
import { clsx } from 'clsx';
import type { CreateOrderRequest, Order } from '../api/orderTypes';

const orderItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, 'Deskripsi wajib diisi'),
  quantity: z.number().min(1, 'Minimal 1'),
  unit: z.string().min(1),
  unit_price: z.number().min(0, 'Harga tidak boleh negatif'),
  notes: z.string().optional(),
});

const orderSchema = z.object({
  customer_id: z.string().min(1, 'Pelanggan wajib dipilih'),
  title: z.string().min(1, 'Judul wajib diisi').max(200),
  product_type: z.string().min(1, 'Jenis produk wajib diisi'),
  notes: z.string().optional(),
  customer_notes: z.string().optional(),
  discount: z.number().min(0),
  due_date: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  items: z.array(orderItemSchema).min(1, 'Minimal 1 item'),
});

type OrderFormValues = z.infer<typeof orderSchema>;

interface OrderFormProps {
  initialData?: Order;
  initialCustomerId?: string;
  onSubmit: (payload: CreateOrderRequest, confirm?: boolean) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function OrderForm({
  initialData,
  initialCustomerId,
  onSubmit,
  onCancel,
  isPending,
}: OrderFormProps) {
  const [customerSearch, setCustomerSearch] = useState(initialData?.customer.name ?? '');
  const [selectedCustomerName, setSelectedCustomerName] = useState(
    initialData?.customer.name ?? ''
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: initialData
      ? {
          customer_id: initialData.customer.id,
          title: initialData.title,
          product_type: initialData.product_type,
          notes: initialData.notes ?? '',
          customer_notes: initialData.customer_notes ?? '',
          discount: parseFloat(initialData.discount) || 0,
          due_date: initialData.due_date ?? '',
          priority: initialData.priority,
          items: initialData.items.map((item) => ({
            id: item.id,
            description: item.description,
            quantity: Number(item.quantity),
            unit: item.unit || 'pcs',
            unit_price: Number(item.unit_price),
            notes: item.notes ?? '',
          })),
        }
      : {
          customer_id: initialCustomerId ?? '',
          title: '',
          product_type: '',
          notes: '',
          customer_notes: '',
          discount: 0,
          due_date: '',
          priority: 'normal',
          items: [{ description: '', quantity: 1, unit: 'pcs', unit_price: 0 }],
        },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedCustomerId = watch('customer_id');
  const watchedItems = watch('items');
  const watchedDiscount = Number(watch('discount') || 0);

  const { data: preselectedCustomer } = useQuery({
    queryKey: ['customer', initialCustomerId],
    queryFn: () => customerApi.get(initialCustomerId!),
    enabled: !!initialCustomerId && !initialData,
  });

  useEffect(() => {
    if (preselectedCustomer) {
      setSelectedCustomerName(preselectedCustomer.name);
      setCustomerSearch(preselectedCustomer.name);
      setValue('customer_id', preselectedCustomer.id, { shouldValidate: true });
    }
  }, [preselectedCustomer, setValue]);

  const { data: customersData } = useQuery({
    queryKey: ['customers-search', customerSearch],
    queryFn: () => customerApi.list({ search: customerSearch, per_page: 10 }),
  });

  const customers = customersData?.data ?? [];

  const subtotal = watchedItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
    0
  );
  const total = Math.max(0, subtotal - watchedDiscount);

  const submitWithConfirm = (confirm: boolean) =>
    handleSubmit((data) => {
      onSubmit(
        {
          customer_id: data.customer_id,
          title: data.title,
          product_type: data.product_type,
          specification: initialData?.specification ?? {},
          notes: data.notes || undefined,
          customer_notes: data.customer_notes || undefined,
          discount: Number.isNaN(data.discount) ? 0 : data.discount,
          due_date: data.due_date || null,
          priority: data.priority,
          items: data.items.map((item) => ({
            id: item.id,
            description: item.description,
            quantity: Number(item.quantity),
            unit: item.unit || 'pcs',
            unit_price: Number(item.unit_price),
            notes: item.notes || undefined,
          })),
          confirm,
        },
        confirm
      );
    });

  return (
    <form className="space-y-6">
      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Pelanggan</h2>
          {selectedCustomerName && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              Dipilih: {selectedCustomerName}
            </span>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Pilih Pelanggan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Cari nama, email, atau telepon..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
          />
          <input type="hidden" {...register('customer_id')} />

          {customers.length > 0 && (
            <div className="mt-2 border border-slate-200 rounded-md max-h-48 overflow-y-auto">
              {customers.map((c) => {
                const isSelected = watchedCustomerId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setValue('customer_id', c.id, { shouldValidate: true });
                      setSelectedCustomerName(c.name);
                      setCustomerSearch(c.name);
                    }}
                    className={clsx(
                      'w-full text-left px-3 py-2 border-b border-slate-100 last:border-0 flex items-center justify-between',
                      isSelected ? 'bg-primary-50' : 'hover:bg-slate-50'
                    )}
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-500">
                        {[c.phone, c.company].filter(Boolean).join(' • ') || 'Tidak ada kontak'}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-primary-600" />}
                  </button>
                );
              })}
            </div>
          )}
          {errors.customer_id && (
            <p className="text-sm text-red-600 mt-1">{errors.customer_id.message}</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
        <h2 className="font-semibold text-slate-900">Detail Order</h2>

        <Input
          label="Judul Order"
          placeholder="Contoh: Banner Event Akhir Tahun"
          error={errors.title?.message}
          required
          {...register('title')}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Jenis Produk"
            placeholder="Contoh: Banner, Stiker, Poster"
            error={errors.product_type?.message}
            required
            {...register('product_type')}
          />

          <Select
            label="Prioritas"
            options={[
              { value: 'low', label: 'Rendah' },
              { value: 'normal', label: 'Normal' },
              { value: 'high', label: 'Tinggi' },
              { value: 'urgent', label: 'Urgent' },
            ]}
            {...register('priority')}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Deadline"
            type="date"
            error={errors.due_date?.message}
            {...register('due_date')}
          />

          <Input
            label="Diskon (Rp)"
            type="number"
            min={0}
            placeholder="0"
            error={errors.discount?.message}
            {...register('discount', { valueAsNumber: true })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Catatan Internal
          </label>
          <textarea
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
            rows={2}
            placeholder="Catatan untuk tim internal"
            {...register('notes')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Catatan untuk Pelanggan
          </label>
          <textarea
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
            rows={2}
            placeholder="Catatan yang akan dilihat pelanggan"
            {...register('customer_notes')}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
        <h2 className="font-semibold text-slate-900">Item Order</h2>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-12 gap-2 p-3 border border-slate-200 rounded-md"
            >
              <div className="col-span-12 md:col-span-5">
                <input
                  placeholder="Deskripsi item"
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  {...register(`items.${index}.description`)}
                />
                {errors.items?.[index]?.description && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.items[index]?.description?.message}
                  </p>
                )}
              </div>

              <div className="col-span-4 md:col-span-2">
                <input
                  type="number"
                  min={1}
                  placeholder="Qty"
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                />
              </div>

              <div className="col-span-4 md:col-span-2">
                <input
                  placeholder="Unit"
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  {...register(`items.${index}.unit`)}
                />
              </div>

              <div className="col-span-4 md:col-span-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Harga"
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  {...register(`items.${index}.unit_price`, { valueAsNumber: true })}
                />
              </div>

              <div className="col-span-12 md:col-span-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 hover:bg-red-50 rounded text-red-600 disabled:opacity-40"
                  disabled={fields.length === 1}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => append({ description: '', quantity: 1, unit: 'pcs', unit_price: 0 })}
        >
          <Plus className="w-4 h-4" />
          Tambah Item
        </Button>

        <div className="pt-4 border-t border-slate-200 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Subtotal</span>
            <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Diskon</span>
            <span className="font-medium text-slate-900">- {formatCurrency(watchedDiscount)}</span>
          </div>
          <div className="flex justify-between text-base pt-2 border-t border-slate-200">
            <span className="font-semibold text-slate-900">Total</span>
            <span className="font-bold text-primary-600">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 sticky bottom-0 bg-slate-50 py-4 -mx-6 px-6 border-t border-slate-200">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        {initialData ? (
          <Button type="button" onClick={submitWithConfirm(false)} disabled={isPending}>
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Simpan Perubahan
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={submitWithConfirm(false)}
              disabled={isPending}
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan Draft
            </Button>
            <Button
              type="button"
              onClick={submitWithConfirm(true)}
              disabled={isPending}
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Konfirmasi Order
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
