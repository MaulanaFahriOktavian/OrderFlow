<?php

declare(strict_types=1);

namespace App\Modules\Order\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Requests\ChangeOrderStatusRequest;
use App\Modules\Order\Requests\CreateOrderRequest;
use App\Modules\Order\Requests\UpdateOrderRequest;
use App\Modules\Order\Resources\OrderResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['customer', 'assignee:id,name']);

        if ($status = $request->get('status')) {
            if ($status === 'overdue') {
                $query->whereNotIn('status', ['completed', 'cancelled'])
                      ->where('due_date', '<', now()->toDateString());
            } else {
                $query->where('status', $status);
            }
        }

        if ($customerId = $request->get('customer_id')) {
            $query->where('customer_id', $customerId);
        }

        if ($assigneeId = $request->get('assigned_to')) {
            $query->where('assigned_to', $assigneeId);
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('number', 'like', "%{$search}%")
                  ->orWhere('title', 'like', "%{$search}%")
                  ->orWhereHas('customer', fn ($cq) =>
                      $cq->where('name', 'like', "%{$search}%")
                  );
            });
        }

        $allowedSort = ['created_at', 'due_date', 'number', 'total_price', 'status', 'priority'];
        $sortBy = in_array($request->get('sort_by'), $allowedSort, true)
            ? $request->get('sort_by')
            : 'created_at';
        $sortDir = $request->get('sort_dir') === 'asc' ? 'asc' : 'desc';
        $query->orderBy($sortBy, $sortDir);

        $orders = $query->paginate((int) $request->get('per_page', 20));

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

    public function store(CreateOrderRequest $request): JsonResponse
    {
        $data = $request->validated();
        $user = $request->user();

        $result = DB::transaction(function () use ($data, $user) {
            $numberGenerator = app('order.number.generator');
            $number = $numberGenerator->generate();

            $order = Order::create([
                'tenant_id' => current_tenant_id(),
                'customer_id' => $data['customer_id'],
                'number' => $number,
                'title' => $data['title'],
                'status' => !empty($data['confirm']) ? 'confirmed' : 'draft',
                'product_type' => $data['product_type'],
                'specification' => $data['specification'] ?? [],
                'notes' => $data['notes'] ?? null,
                'customer_notes' => $data['customer_notes'] ?? null,
                'discount' => $data['discount'] ?? 0,
                'due_date' => $data['due_date'] ?? null,
                'priority' => $data['priority'] ?? 'normal',
                'assigned_to' => $data['assigned_to'] ?? null,
                'created_by' => $user->id,
            ]);

            foreach ($data['items'] as $index => $itemData) {
                OrderItem::create([
                    'tenant_id' => current_tenant_id(),
                    'order_id' => $order->id,
                    'description' => $itemData['description'],
                    'quantity' => $itemData['quantity'],
                    'unit' => $itemData['unit'] ?: 'pcs',
                    'unit_price' => $itemData['unit_price'],
                    'notes' => $itemData['notes'] ?? null,
                    'sort_order' => $index,
                ]);
            }

            $order->recalculateTotal();
            $order->customer->recalculateStats();

            return $order->load(['customer', 'items', 'creator', 'assignee']);
        });

        return response()->json([
            'success' => true,
            'data' => new OrderResource($result),
        ], Response::HTTP_CREATED);
    }

    public function show(string $id): JsonResponse
    {
        $order = Order::with(['customer', 'items', 'creator', 'assignee'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => new OrderResource($order),
        ]);
    }

    public function update(UpdateOrderRequest $request, string $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        if ($order->isCompleted() || $order->isCancelled()) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'ORDER_IMMUTABLE',
                    'message' => 'Order yang sudah selesai atau dibatalkan tidak bisa diubah.',
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $data = $request->validated();
        $previousCustomer = $order->customer;

        DB::transaction(function () use ($order, $data) {
            $order->update(collect($data)->except('items')->toArray());

            if (isset($data['items'])) {
                $existingIds = [];

                foreach ($data['items'] as $index => $itemData) {
                    if (!empty($itemData['id'])) {
                        $item = OrderItem::where('id', $itemData['id'])
                            ->where('order_id', $order->id)
                            ->firstOrFail();
                        $item->update([
                            'description' => $itemData['description'],
                            'quantity' => $itemData['quantity'],
                            'unit' => $itemData['unit'] ?: 'pcs',
                            'unit_price' => $itemData['unit_price'],
                            'notes' => $itemData['notes'] ?? null,
                            'sort_order' => $index,
                        ]);
                        $existingIds[] = $item->id;
                    } else {
                        $newItem = OrderItem::create([
                            'tenant_id' => current_tenant_id(),
                            'order_id' => $order->id,
                            'description' => $itemData['description'],
                            'quantity' => $itemData['quantity'],
                            'unit' => $itemData['unit'] ?: 'pcs',
                            'unit_price' => $itemData['unit_price'],
                            'notes' => $itemData['notes'] ?? null,
                            'sort_order' => $index,
                        ]);
                        $existingIds[] = $newItem->id;
                    }
                }

                $order->items()
                    ->whereNotIn('id', $existingIds)
                    ->delete();
            }

            $order->recalculateTotal();
            $order->customer()->first()?->recalculateStats();
        });

        if ($previousCustomer && $previousCustomer->id !== $order->customer_id) {
            $previousCustomer->recalculateStats();
        }

        $order->load(['customer', 'items', 'creator', 'assignee']);

        return response()->json([
            'success' => true,
            'data' => new OrderResource($order),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        if (!$order->isDraft()) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'ORDER_NOT_DRAFT',
                    'message' => 'Hanya order dengan status draft yang bisa dihapus. Gunakan "Batalkan" untuk order yang sudah dikonfirmasi.',
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        DB::transaction(function () use ($order) {
            $customer = $order->customer;
            $order->items()->delete();
            $order->delete();

            $customer?->recalculateStats();
        });

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Order berhasil dihapus.'],
        ]);
    }

    public function changeStatus(ChangeOrderStatusRequest $request, string $id): JsonResponse
    {
        $order = Order::findOrFail($id);
        $data = $request->validated();
        $newStatus = $data['status'];

        $validTransitions = $this->getValidTransitions($order->status);
        if (!in_array($newStatus, $validTransitions, true)) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'INVALID_STATUS_TRANSITION',
                    'message' => "Tidak bisa mengubah status dari '{$order->status}' ke '{$newStatus}'.",
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $updateData = ['status' => $newStatus];

        if ($newStatus === 'completed') {
            $updateData['completed_at'] = now();
        }

        if ($newStatus === 'cancelled') {
            $updateData['cancelled_at'] = now();
            $updateData['cancelled_reason'] = $data['cancelled_reason'] ?? null;
        }

        $order->update($updateData);
        $order->customer->recalculateStats();

        $order->load(['customer', 'items', 'creator', 'assignee']);

        return response()->json([
            'success' => true,
            'data' => new OrderResource($order),
        ]);
    }

    public function statistics(): JsonResponse
    {
        $startOfMonth = now()->startOfMonth();

        $stats = Order::query()
            ->selectRaw("
                SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as total_this_month,
                SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
                SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
                SUM(CASE WHEN status = 'in_production' THEN 1 ELSE 0 END) as in_production,
                SUM(CASE WHEN status = 'ready' THEN 1 ELSE 0 END) as ready,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status NOT IN ('completed', 'cancelled') AND due_date < CURDATE() THEN 1 ELSE 0 END) as overdue,
                COALESCE(SUM(CASE WHEN status != 'cancelled' AND created_at >= ? THEN total_price ELSE 0 END), 0) as revenue_this_month,
                COALESCE(SUM(CASE WHEN status != 'cancelled' THEN GREATEST(total_price - paid_amount, 0) ELSE 0 END), 0) as outstanding
            ", [$startOfMonth, $startOfMonth])
            ->first();

        return response()->json([
            'success' => true,
            'data' => [
                'orders' => [
                    'total_this_month' => (int) ($stats->total_this_month ?? 0),
                    'draft' => (int) ($stats->draft ?? 0),
                    'confirmed' => (int) ($stats->confirmed ?? 0),
                    'in_production' => (int) ($stats->in_production ?? 0),
                    'ready' => (int) ($stats->ready ?? 0),
                    'completed' => (int) ($stats->completed ?? 0),
                    'overdue' => (int) ($stats->overdue ?? 0),
                ],
                'revenue' => [
                    'this_month' => (float) ($stats->revenue_this_month ?? 0),
                    'outstanding' => (float) ($stats->outstanding ?? 0),
                ],
            ],
        ]);
    }

    private function getValidTransitions(string $currentStatus): array
    {
        return match ($currentStatus) {
            'draft' => ['confirmed', 'cancelled'],
            'confirmed' => ['in_production', 'cancelled'],
            'in_production' => ['ready', 'cancelled'],
            'ready' => ['completed', 'cancelled'],
            default => [],
        };
    }
}
