<?php

declare(strict_types=1);

namespace App\Modules\Report\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Report\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function __construct(
        private readonly ReportService $reportService
    ) {}

    public function orders(Request $request): JsonResponse
    {
        $tenantId = current_tenant_id();
        $period = $request->input('period', 'this_month');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $report = $this->reportService->orderReport($tenantId, $period, $startDate, $endDate);

        return response()->json([
            'success' => true,
            'data' => $report,
        ]);
    }

    public function revenue(Request $request): JsonResponse
    {
        $tenantId = current_tenant_id();
        $period = $request->input('period', 'this_month');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $report = $this->reportService->revenueReport($tenantId, $period, $startDate, $endDate);

        return response()->json([
            'success' => true,
            'data' => $report,
        ]);
    }

    public function production(Request $request): JsonResponse
    {
        $tenantId = current_tenant_id();
        $period = $request->input('period', 'this_month');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $report = $this->reportService->productionReport($tenantId, $period, $startDate, $endDate);

        return response()->json([
            'success' => true,
            'data' => $report,
        ]);
    }
}