import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, Phone, Building2, MapPin, FileText } from 'lucide-react';
import { customerApi } from '../api/customerApi';
import { Button } from '@shared/components/ui/Button';
import { Badge, getOrderStatusVariant, getOrderStatusLabel } from '@shared/components/ui/Badge';
import { formatCurrency, formatDate } from '@shared/lib/formatters';

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => customerApi.get(id!),
    enabled: !!id,
  });

  const { data: ordersData, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['customer-orders', id],
    queryFn: () => customerApi.orders(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="p-6 text-slate-500">Memuat...</div>;
  }

  if (!customer) {
    return <div className="p-6 text-red-600">Pelanggan tidak ditemukan</div>;
  }

  const orders = ordersData?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/customers')}
          className="p-2 hover:bg-slate-100 rounded-md"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{customer.name}</h1>
          {customer.company && (
            <p className="text-sm text-slate-500">{customer.company}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-lg border border-slate-200 p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">Informasi Kontak</h2>

          {customer.email && (
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Email</div>
                <div className="text-sm text-slate-900">{customer.email}</div>
              </div>
            </div>
          )}

          {customer.phone && (
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Telepon</div>
                <div className="text-sm text-slate-900">{customer.phone}</div>
              </div>
            </div>
          )}

          {customer.company && (
            <div className="flex items-start gap-3">
              <Building2 className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Perusahaan</div>
                <div className="text-sm text-slate-900">{customer.company}</div>
              </div>
            </div>
          )}

          {customer.address && (
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Alamat</div>
                <div className="text-sm text-slate-900">{customer.address}</div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200">
            <div className="text-xs text-slate-500">Total Order</div>
            <div className="text-2xl font-bold text-slate-900">{customer.total_orders}</div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Total Belanja</div>
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(customer.total_spent)}
            </div>
          </div>

          {customer.notes && (
            <div className="pt-4 border-t border-slate-200">
              <div className="text-xs text-slate-500 mb-1">Catatan</div>
              <div className="text-sm text-slate-700 whitespace-pre-wrap">{customer.notes}</div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Riwayat Order</h2>
            <Button size="sm" onClick={() => navigate('/orders/create', { state: { customerId: customer.id } })}>
              <FileText className="w-4 h-4" />
              Buat Order
            </Button>
          </div>

          {isOrdersLoading ? (
            <div className="text-sm text-slate-500 text-center py-8">Memuat riwayat order...</div>
          ) : orders.length === 0 ? (
            <div className="text-sm text-slate-500 text-center py-8">
              Pelanggan ini belum memiliki order
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {orders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className="w-full text-left py-3 px-2 hover:bg-slate-50 rounded flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium text-slate-900">{order.number}</span>
                      <Badge variant={getOrderStatusVariant(order.status)}>
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-700 mt-0.5">{order.title}</div>
                    <div className="text-xs text-slate-500">{formatDate(order.created_at)}</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {formatCurrency(order.total_price)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
