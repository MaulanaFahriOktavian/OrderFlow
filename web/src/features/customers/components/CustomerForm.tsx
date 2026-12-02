import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import type { Customer } from '../api/customerTypes';

const customerSchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi').max(150),
  email: z.string().email('Email tidak valid').or(z.literal('')).optional(),
  phone: z.string().max(30).optional(),
  company: z.string().max(150).optional(),
  address: z.string().max(500).optional(),
  notes: z.string().max(2000).optional(),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  initialData?: Customer;
  onSubmit: (data: CustomerFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function CustomerForm({ initialData, onSubmit, onCancel, isPending }: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          email: initialData.email ?? '',
          phone: initialData.phone ?? '',
          company: initialData.company ?? '',
          address: initialData.address ?? '',
          notes: initialData.notes ?? '',
        }
      : undefined,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Nama"
        placeholder="Nama pelanggan"
        error={errors.name?.message}
        required
        {...register('name')}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Email"
          type="email"
          placeholder="email@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Telepon"
          placeholder="08xxxxxxxxxx"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <Input
        label="Perusahaan"
        placeholder="Nama perusahaan (opsional)"
        error={errors.company?.message}
        {...register('company')}
      />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Alamat
        </label>
        <textarea
          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
          rows={2}
          placeholder="Alamat lengkap (opsional)"
          {...register('address')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Catatan
        </label>
        <textarea
          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
          rows={3}
          placeholder="Catatan internal tentang pelanggan"
          {...register('notes')}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Menyimpan...' : initialData ? 'Update' : 'Simpan'}
        </Button>
      </div>
    </form>
  );
}
