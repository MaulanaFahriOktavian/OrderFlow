import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  TrendingUp,
  AlertCircle,
  Package,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { orderApi } from '@features/orders/api/orderApi';
import { Button } from '@shared/components/ui/Button';
import { formatCurrency } from '@shared/lib/formatters';

export function DashboardPage() {
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: orderApi.statistics,
    refetchInterval: 30000,
  });

  const orders = stats?.orders;
  const revenue = stats?.revenue;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Ringkasan operasional workspace Anda</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Order Bulan Ini"
          value={isLoading ? '...' : String(orders?.total_this_month ?? 0)}
          icon={ClipboardList}
        />
        <StatCard
          label="Pendapatan Bulan Ini"
          value={isLoading ? '...' : formatCurrency(revenue?.this_month ?? 0)}
          icon={TrendingUp}
        />
        <StatCard
          label="Overdue"
          value={isLoading ? '...' : String(orders?.overdue ?? 0)}
          icon={AlertCircle}
          variant="danger"
          onClick={() => navigate('/orders?status=overdue')}
        />
        <StatCard
          label="Dalam Produksi"
          value={isLoading ? '...' : String(orders?.in_production ?? 0)}
          icon={Package}
          variant="warning"
          onClick={() => navigate('/orders?status=in_production')}
        />
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Status Order</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatusBox label="Draft" count={orders?.draft ?? 0} color="bg-slate-100 text-slate-700" />
          <StatusBox label="Dikonfirmasi" count={orders?.confirmed ?? 0} color="bg-blue-100 text-blue-700" />
          <StatusBox label="Produksi" count={orders?.in_production ?? 0} color="bg-amber-100 text-amber-700" />
          <StatusBox label="Siap" count={orders?.ready ?? 0} color="bg-emerald-100 text-emerald-700" />
          <StatusBox label="Selesai" count={orders?.completed ?? 0} color="bg-slate-100 text-slate-600" />
        </div>
      </div>

      {(orders?.total_this_month ?? 0) === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Selamat datang di OrderFlow!
          </h3>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
            Workspace Anda sudah siap. Mulai dengan membuat order pertama atau menambahkan pelanggan.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button onClick={() => navigate('/orders/create')}>
              <CheckCircle2 className="w-4 h-4" />
              Buat Order Pertama
            </Button>
            <Button variant="secondary" onClick={() => navigate('/customers')}>
              <Users className="w-4 h-4" />
              Tambah Pelanggan
            </Button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => navigate('/orders/create')}
              className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="p-2 bg-primary-50 rounded-md">
                <ClipboardList className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900">Buat Order Baru</div>
                <div className="text-xs text-slate-500">Catat pesanan pelanggan</div>
              </div>
            </button>

            <button
              onClick={() => navigate('/customers')}
              className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="p-2 bg-emerald-50 rounded-md">
                <Users className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900">Kelola Pelanggan</div>
                <div className="text-xs text-slate-500">Lihat &amp; tambah pelanggan</div>
              </div>
            </button>

            <button
              onClick={() => navigate('/orders')}
              className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="p-2 bg-amber-50 rounded-md">
                <Package className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900">Lihat Semua Order</div>
                <div className="text-xs text-slate-500">Pantau semua pesanan</div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'danger' | 'warning';
  onClick?: () => void;
}

function StatCard({ label, value, icon: Icon, variant = 'default', onClick }: StatCardProps) {
  const variantStyles = {
    default: 'text-primary-600 bg-primary-50',
    danger: 'text-red-600 bg-red-50',
    warning: 'text-amber-600 bg-amber-50',
  };

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className="bg-white rounded-lg border border-slate-200 p-5 text-left w-full hover:shadow-sm transition-shadow disabled:cursor-default disabled:hover:shadow-none"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${variantStyles[variant]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </button>
  );
}

function StatusBox({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) {
  return (
    <div className={`rounded-lg p-3 ${color}`}>
      <div className="text-xs font-medium opacity-80">{label}</div>
      <div className="text-2xl font-bold mt-1">{count}</div>
    </div>
  );
}
