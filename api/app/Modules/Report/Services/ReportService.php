<?php

declare(strict_types=1);

namespace App\Modules\Report\Services;

use App\Modules\Customer\Models\Customer;
use App\Modules\Order\Models\Order;
use App\Modules\Payment\Models\Payment;
use App\Modules\Production\Models\ProductionLog;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * Laporan ringkasan order untuk periode tertentu.
     */
    public function orderReport(string $tenantId, string $period, ?string $startDate = null, ?string $endDate = null): array
    {
        [$start, $end] = $this->resolvePeriod($period, $startDate, $endDate);

        $query = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$start, $end]);

        $total = (clone $query)->count();

        $byStatus = (clone $query)
            ->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $byPriority = (clone $query)
            ->select('priority', DB::raw('COUNT(*) as count'))
            ->groupBy('priority')
            ->pluck('count', 'priority')
            ->toArray();

        $byProductType = (clone $query)
            ->select('product_type', DB::raw('COUNT(*) as count'))
            ->groupBy('product_type')
            ->orderByDesc('count')
            ->limit(10)
            ->pluck('count', 'product_type')
            ->toArray();

        $overdue = (clone $query)
            ->where('status', '!=', 'completed')
            ->where('status', '!=', 'cancelled')
            ->where('due_date', '<', now()->toDateString())
            ->count();

        $revenue = (clone $query)
            ->where('status', '!=', 'cancelled')
            ->sum('total_price');

        return [
            'period' => [
                'start' => $start->toDateString(),
                'end' => $end->toDateString(),
                'label' => $this->periodLabel($period, $start, $end),
            ],
            'summary' => [
                'total_orders' => $total,
                'total_revenue' => (float) $revenue,
                'overdue_orders' => $overdue,
                'avg_order_value' => $total > 0 ? round($revenue / $total, 2) : 0,
            ],
            'by_status' => $byStatus,
            'by_priority' => $byPriority,
            'by_product_type' => $byProductType,
        ];
    }

    /**
     * Laporan revenue untuk periode tertentu.
     */
    public function revenueReport(string $tenantId, string $period, ?string $startDate = null, ?string $endDate = null): array
    {
        [$start, $end] = $this->resolvePeriod($period, $startDate, $endDate);

        // Total revenue
        $totalRevenue = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', '!=', 'cancelled')
            ->whereBetween('created_at', [$start, $end])
            ->sum('total_price');

        // Total received
        $totalReceived = Payment::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('type', '!=', 'refund')
            ->whereBetween('paid_at', [$start, $end])
            ->sum('amount');

        // Outstanding
        $outstanding = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', '!=', 'cancelled')
            ->whereBetween('created_at', [$start, $end])
            ->selectRaw('SUM(total_price - paid_amount) as outstanding')
            ->value('outstanding') ?? 0;

        // Daily breakdown
        $daily = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', '!=', 'cancelled')
            ->whereBetween('created_at', [$start, $end])
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as order_count'),
                DB::raw('SUM(total_price) as revenue')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => [
                'date' => $row->date,
                'order_count' => (int) $row->order_count,
                'revenue' => (float) $row->revenue,
            ])
            ->toArray();

        // By payment method
        $byMethod = Payment::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('type', '!=', 'refund')
            ->whereBetween('paid_at', [$start, $end])
            ->select('payment_method', DB::raw('SUM(amount) as total'))
            ->groupBy('payment_method')
            ->pluck('total', 'payment_method')
            ->toArray();

        // Top customers
        $topCustomers = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', '!=', 'cancelled')
            ->whereBetween('created_at', [$start, $end])
            ->select('customer_id', DB::raw('SUM(total_price) as total'), DB::raw('COUNT(*) as order_count'))
            ->groupBy('customer_id')
            ->orderByDesc('total')
            ->limit(5)
            ->with('customer:id,name,company')
            ->get()
            ->map(fn ($row) => [
                'customer' => [
                    'id' => $row->customer->id,
                    'name' => $row->customer->name,
                    'company' => $row->customer->company,
                ],
                'total' => (float) $row->total,
                'order_count' => (int) $row->order_count,
            ])
            ->toArray();

        return [
            'period' => [
                'start' => $start->toDateString(),
                'end' => $end->toDateString(),
                'label' => $this->periodLabel($period, $start, $end),
            ],
            'summary' => [
                'total_revenue' => (float) $totalRevenue,
                'total_received' => (float) $totalReceived,
                'outstanding' => (float) $outstanding,
            ],
            'daily' => $daily,
            'by_payment_method' => $byMethod,
            'top_customers' => $topCustomers,
        ];
    }

    /**
     * Laporan produksi.
     */
    public function productionReport(string $tenantId, string $period, ?string $startDate = null, ?string $endDate = null): array
    {
        [$start, $end] = $this->resolvePeriod($period, $startDate, $endDate);

        $completed = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', 'completed')
            ->whereBetween('completed_at', [$start, $end])
            ->count();

        $cancelled = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', 'cancelled')
            ->whereBetween('cancelled_at', [$start, $end])
            ->count();

        $overdue = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', '!=', 'completed')
            ->where('status', '!=', 'cancelled')
            ->where('due_date', '<', now()->toDateString())
            ->count();

        // Rata-rata waktu produksi (dari confirmed ke completed)
        $avgCompletionDays = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', 'completed')
            ->whereBetween('completed_at', [$start, $end])
            ->whereNotNull('completed_at')
            ->selectRaw('AVG(DATEDIFF(completed_at, created_at)) as avg_days')
            ->value('avg_days');

        // By operator
        $byOperator = Order::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->where('status', 'completed')
            ->whereBetween('completed_at', [$start, $end])
            ->whereNotNull('assigned_to')
            ->select('assigned_to', DB::raw('COUNT(*) as count'))
            ->groupBy('assigned_to')
            ->with('assignee:id,name')
            ->get()
            ->map(fn ($row) => [
                'operator' => [
                    'id' => $row->assignee->id,
                    'name' => $row->assignee->name,
                ],
                'completed_count' => (int) $row->count,
            ])
            ->toArray();

        return [
            'period' => [
                'start' => $start->toDateString(),
                'end' => $end->toDateString(),
                'label' => $this->periodLabel($period, $start, $end),
            ],
            'summary' => [
                'completed' => $completed,
                'cancelled' => $cancelled,
                'overdue' => $overdue,
                'avg_completion_days' => $avgCompletionDays ? round((float) $avgCompletionDays, 1) : null,
            ],
            'by_operator' => $byOperator,
        ];
    }

    /**
     * Resolve period ke start & end date.
     */
    private function resolvePeriod(string $period, ?string $startDate, ?string $endDate): array
    {
        if ($period === 'custom' && $startDate && $endDate) {
            return [
                Carbon::parse($startDate)->startOfDay(),
                Carbon::parse($endDate)->endOfDay(),
            ];
        }

        return match ($period) {
            'today' => [now()->startOfDay(), now()->endOfDay()],
            'yesterday' => [now()->subDay()->startOfDay(), now()->subDay()->endOfDay()],
            'this_week' => [now()->startOfWeek(), now()->endOfWeek()],
            'last_week' => [now()->subWeek()->startOfWeek(), now()->subWeek()->endOfWeek()],
            'this_month' => [now()->startOfMonth(), now()->endOfMonth()],
            'last_month' => [now()->subMonth()->startOfMonth(), now()->subMonth()->endOfMonth()],
            'this_year' => [now()->startOfYear(), now()->endOfYear()],
            default => [now()->startOfMonth(), now()->endOfMonth()],
        };
    }

    private function periodLabel(string $period, Carbon $start, Carbon $end): string
    {
        return match ($period) {
            'today' => 'Hari Ini',
            'yesterday' => 'Kemarin',
            'this_week' => 'Minggu Ini',
            'last_week' => 'Minggu Lalu',
            'this_month' => 'Bulan Ini',
            'last_month' => 'Bulan Lalu',
            'this_year' => 'Tahun Ini',
            'custom' => $start->format('d M Y') . ' - ' . $end->format('d M Y'),
            default => 'Bulan Ini',
        };
    }
}