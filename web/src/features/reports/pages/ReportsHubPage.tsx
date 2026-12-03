import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, Factory, Loader2 } from 'lucide-react';
import { reportApi, Period } from '../api/reportApi';
import { PeriodSelector } from '../components/PeriodSelector';
import { formatCurrency } from '@shared/lib/formatters';
import { clsx } from 'clsx';

export function ReportsHubPage() {
  const [activeTab, setActiveTab] = useState<'orders' | 'revenue' | 'production'>('orders');
  const [period, setPeriod] = useState<Period>('this_month');
  const [startDate, setStartDate] = useState<string | undefined>();
  const [endDate, setEndDate] = useState<string | undefined>();

  const handlePeriodChange = (p: Period, start?: string, end?: string) => {
    setPeriod(p);
    setStartDate(start);
    setEndDate(end);
  };

  const tabs = [
    { id: 'orders' as const, label: 'Order', icon: BarChart3 },
    { id: 'revenue' as const, label: 'Pendapatan', icon: TrendingUp },
    { id: 'production' as const, label: 'Produksi', icon: Factory },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Laporan</h1>
        <p className="text-sm text-slate-500 mt-1">Analisis performa bisnis Anda</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Period Selector */}
      <PeriodSelector value={period} onChange={handlePeriodChange} />

      {/* Content */}
      {activeTab === 'orders' && (
        <OrderReport period={period} startDate={startDate} endDate={endDate} />
      )}
      {activeTab === 'revenue' && (
        <RevenueReport period={period} startDate={startDate} endDate={endDate} />
      )}
      {activeTab === 'production' && (
        <ProductionReport period={period} startDate={startDate} endDate={endDate} />
      )}
    </div>
  );
}

function OrderReport({ period, startDate, endDate }: { period: Period; startDate?: string; endDate?: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['report-orders', period, startDate, endDate],
    queryFn: () => reportApi.orders(period, startDate, endDate),
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="text-sm text-slate-500">Periode: {data.period.label}</div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Total Order" value={data.summary.total_orders.toString()} />
        <StatCard label="Total Pendapatan" value={formatCurrency(data.summary.total_revenue)} />
        <StatCard label="Order Terlambat" value={data.summary.overdue_orders.toString()} variant="danger" />
        <StatCard label="Rata-rata Order" value={formatCurrency(data.summary.avg_order_value)} />
      </div>

      {/* By Status */}
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Order per Status</h3>
        <div className="space-y-2">
          {Object.entries(data.by_status).map(([status, count]) => (
            <div key={status} className="flex items-center gap-3">
              <span className="text-sm text-slate-600 w-32 capitalize">{status.replace('_', ' ')}</span>
              <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                <div
                  className="bg-primary-500 h-full flex items-center justify-end px-2 text-xs text-white font-medium"
                  style={{
                    width: `${Math.min(100, (count / data.summary.total_orders) * 100)}%`,
                  }}
                >
                  {count}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* By Product Type */}
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Top Jenis Produk</h3>
        {Object.keys(data.by_product_type).length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">Belum ada data</p>
        ) : (
          <div className="space-y-2">
            {Object.entries(data.by_product_type).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-700">{type}</span>
                <span className="text-sm font-medium text-slate-900">{count} order</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RevenueReport({ period, startDate, endDate }: { period: Period; startDate?: string; endDate?: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['report-revenue', period, startDate, endDate],
    queryFn: () => reportApi.revenue(period, startDate, endDate),
  });

  if (isLoading) return <LoadingSkeleton />;
  if (!data) return null;

  const maxDailyRevenue = Math.max(...data.daily.map((d) => d.revenue), 1);

  return (
    <div className="space-y-6">
      <div className="text-sm text-slate-500">Periode: {data.period.label}</div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Total Pendapatan" value={formatCurrency(data.summary.total_revenue)} />
        <StatCard label="Sudah Diterima" value={formatCurrency(data.summary.total_received)} variant="success" />
        <StatCard label="Piutang" value={formatCurrency(data.summary.outstanding)} variant="warning" />
      </div>

      {/* Daily chart */}
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Pendapatan Harian</h3>
        {data.daily.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">Belum ada data</p>
        ) : (
          <div className="space-y-1">
            {data.daily.map((day) => (
              <div key={day.date} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-20">{new Date(day.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full flex items-center justify-end px-2 text-xs text-white font-medium"
                    style={{ width: `${(day.revenue / maxDailyRevenue) * 100}%` }}
                  >
                    {day.revenue > 0 && formatCurrency(day.revenue)}
                  </div>
                </div>
                <span className="text-xs text-slate-500 w-16 text-right">{day.order_count} order</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Customers */}
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Top 5 Pelanggan</h3>
        {data.top_customers.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">Belum ada data</p>
        ) : (
          <div className="space-y-2">
            {data.top_customers.map((item, idx) => (
              <div key={item.customer.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-400 w-6">#{idx + 1}</span>
                  <div>
                    <div className="text-sm font-medium text-slate-900">{item.customer.name}</div>
                    {item.customer.company && (
                      <div className="text-xs text-slate-500">{item.customer.company}</div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-900">{formatCurrency(item.total)}</div>
                  <div className="text-xs text-slate-500">{item.order_count} order</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductionReport({ period, startDate, endDate }: { period: Period; startDate?: string; endDate?: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['report-production', period, startDate, endDate],
    queryFn: () => reportApi.production(period, startDate, endDate),
  });

  if (isLoading) return <LoadingSkeleton />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="text-sm text-slate-500">Periode: {data.period.label}</div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Order Selesai" value={data.summary.completed.toString()} variant="success" />
        <StatCard label="Order Dibatalkan" value={data.summary.cancelled.toString()} variant="danger" />
        <StatCard label="Order Terlambat" value={data.summary.overdue.toString()} variant="danger" />
        <StatCard
          label="Rata-rata Waktu Selesai"
          value={data.summary.avg_completion_days ? `${data.summary.avg_completion_days} hari` : '-'}
        />
      </div>

      {/* By Operator */}
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Performa Operator</h3>
        {data.by_operator.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">Belum ada data</p>
        ) : (
          <div className="space-y-2">
            {data.by_operator.map((item) => (
              <div key={item.operator.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-700">{item.operator.name}</span>
                <span className="text-sm font-medium text-slate-900">{item.completed_count} order selesai</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  variant = 'default',
}: {
  label: string;
  value: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const variants = {
    default: 'text-primary-600 bg-primary-50',
    success: 'text-emerald-600 bg-emerald-50',
    warning: 'text-amber-600 bg-amber-50',
    danger: 'text-red-600 bg-red-50',
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={clsx('text-2xl font-bold', variants[variant].split(' ')[0])}>{value}</div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg border border-slate-200 p-4 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-1/2 mb-2"></div>
            <div className="h-6 bg-slate-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-lg border border-slate-200 p-5 animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-6 bg-slate-200 rounded"></div>
          ))}
        </div>
      </div>
    </div>
  );
}