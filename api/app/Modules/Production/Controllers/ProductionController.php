<?php

declare(strict_types=1);

namespace App\Modules\Production\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Resources\OrderResource;
use App\Modules\Production\Models\ProductionLog;
use App\Modules\Production\Resources\ProductionLogResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class ProductionController extends Controller
{
    public function queue(Request $request): JsonResponse
    {
        $user = $request->user();
        $status = $request->get('status', 'ready,in_production');
        $assignedToMe = $request->boolean('assigned_to_me');

        $query = Order::with(['customer', 'assignee:id,name'])
            ->whereIn('status', explode(',', $status));

        if ($assignedToMe) {
            $query->where('assigned_to', $user->id);
        }

        $query->orderByRaw("
            CASE
                WHEN due_date < CURDATE() AND status NOT IN ('completed', 'cancelled') THEN 0
                ELSE 1
            END
        ")
        ->orderByRaw('due_date IS NULL ASC')
        ->orderBy('due_date', 'asc')
        ->orderByRaw("
            CASE priority
                WHEN 'urgent' THEN 0
                WHEN 'high' THEN 1
                WHEN 'normal' THEN 2
                WHEN 'low' THEN 3
                ELSE 4
            END
        ");

        $orders = $query->paginate((int) $request->get('per_page', 50));

        return response()->json([
            'success' => true,
            'data' => OrderResource::collection($orders),
            'meta' => [
                'page' => $orders->currentPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
                'last_page' => $orders->lastPage(),
            ],
        ]);
    }

    public function start(Request $request, string $orderId): JsonResponse
    {
        return $this->changeProductionStatus($request, $orderId, 'in_production');
    }

    public function complete(Request $request, string $orderId): JsonResponse
    {
        $notes = $request->input('notes');
        $duration = $request->input('duration_minutes') !== null
            ? (int) $request->input('duration_minutes')
            : null;

        return $this->changeProductionStatus($request, $orderId, 'ready', $notes, $duration);
    }

    public function logs(string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);

        $logs = ProductionLog::where('order_id', $order->id)
            ->with('actor')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => ProductionLogResource::collection($logs),
        ]);
    }

    private function changeProductionStatus(
        Request $request,
        string $orderId,
        string $newStatus,
        ?string $notes = null,
        ?int $duration = null
    ): JsonResponse {
        $order = Order::findOrFail($orderId);
        $user = $request->user();

        $validTransitions = [
            'confirmed' => ['in_production'],
            'in_production' => ['ready'],
        ];

        $allowed = $validTransitions[$order->status] ?? [];
        if (!in_array($newStatus, $allowed, true)) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'INVALID_TRANSITION',
                    'message' => "Status order saat ini ({$order->status}) tidak bisa diubah ke {$newStatus}.",
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $oldStatus = $order->status;

        DB::transaction(function () use ($order, $user, $oldStatus, $newStatus, $notes, $duration, $request) {
            $order->update(['status' => $newStatus]);

            ProductionLog::create([
                'tenant_id' => $order->tenant_id,
                'order_id' => $order->id,
                'actor_id' => $user->id,
                'from_status' => $oldStatus,
                'to_status' => $newStatus,
                'notes' => $notes ?? $request->input('notes'),
                'duration_minutes' => $duration ?? ($request->input('duration_minutes') !== null ? (int) $request->input('duration_minutes') : null),
            ]);
        });

        $order->load(['customer', 'assignee']);

        return response()->json([
            'success' => true,
            'data' => new OrderResource($order),
        ]);
    }
}
