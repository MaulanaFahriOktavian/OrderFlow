import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Search, Edit2, Trash2 } from 'lucide-react';
import { customerApi } from '../api/customerApi';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { EmptyState } from '@shared/components/ui/EmptyState';
import { CustomerForm, CustomerFormValues } from '../components/CustomerForm';
import { useToast } from '@shared/components/ui/Toast';
import { formatCurrency, formatDate } from '@shared/lib/formatters';
import type { Customer } from '../api/customerTypes';

export function CustomerListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['customers', search],
    queryFn: () => customerApi.list({ search }),
  });

  const createMutation = useMutation({
    mutationFn: customerApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setIsCreateOpen(false);
      toast.success('Pelanggan berhasil ditambahkan');
    },
    onError: () => {
      toast.error('Gagal menambahkan pelanggan');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CustomerFormValues> }) =>
      customerApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setEditingCustomer(null);
      toast.success('Pelanggan berhasil diupdate');
    },
    onError: () => {
      toast.error('Gagal mengupdate pelanggan');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: customerApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setDeletingCustomer(null);
      toast.success('Pelanggan berhasil dihapus');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal menghapus pelanggan';
      toast.error('Gagal menghapus', message);
      setDeletingCustomer(null);
    },
  });

  const customers = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pelanggan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola data pelanggan Anda
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="w-4 h-4" />
          Tambah Pelanggan
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Cari nama, email, telepon, atau perusahaan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
        />
      </div>

      {isLoading ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-slate-500">
          Memuat data...
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search ? 'Tidak ada hasil' : 'Belum ada pelanggan'}
          description={
            search
              ? 'Coba kata kunci lain'
              : 'Tambah pelanggan pertama Anda untuk mulai membuat order'
          }
          actionLabel={!search ? 'Tambah Pelanggan' : undefined}
          onAction={!search ? () => setIsCreateOpen(true) : undefined}
        />
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Nama</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Kontak</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Perusahaan</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 uppercase">Total Order</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 uppercase">Total Belanja</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="hover:bg-slate-50 cursor-pointer"
                  onClick={() => navigate(`/customers/${customer.id}`)}
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{customer.name}</div>
                    <div className="text-xs text-slate-500">
                      Ditambahkan {formatDate(customer.created_at)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {customer.email && <div>{customer.email}</div>}
                    {customer.phone && <div>{customer.phone}</div>}
                    {!customer.email && !customer.phone && (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {customer.company ?? '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900 text-right">
                    {customer.total_orders}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900 text-right">
                    {formatCurrency(customer.total_spent)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setEditingCustomer(customer)}
                        className="p-1.5 hover:bg-slate-100 rounded"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => setDeletingCustomer(customer)}
                        className="p-1.5 hover:bg-red-50 rounded"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Tambah Pelanggan"
      >
        <CustomerForm
          onSubmit={(data) => createMutation.mutate(data)}
          onCancel={() => setIsCreateOpen(false)}
          isPending={createMutation.isPending}
        />
      </Modal>

      <Modal
        isOpen={!!editingCustomer}
        onClose={() => setEditingCustomer(null)}
        title="Edit Pelanggan"
      >
        {editingCustomer && (
          <CustomerForm
            initialData={editingCustomer}
            onSubmit={(data) =>
              updateMutation.mutate({ id: editingCustomer.id, data })
            }
            onCancel={() => setEditingCustomer(null)}
            isPending={updateMutation.isPending}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        title="Hapus Pelanggan"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeletingCustomer(null)}
              disabled={deleteMutation.isPending}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => deletingCustomer && deleteMutation.mutate(deletingCustomer.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </Button>
          </>
        }
      >
        {deletingCustomer && (
          <div>
            <p className="text-sm text-slate-600">
              Apakah Anda yakin ingin menghapus pelanggan{' '}
              <strong>{deletingCustomer.name}</strong>?
            </p>
            <p className="text-sm text-slate-500 mt-2">
              Tindakan ini tidak bisa dibatalkan. Pelanggan dengan order aktif tidak bisa dihapus.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
