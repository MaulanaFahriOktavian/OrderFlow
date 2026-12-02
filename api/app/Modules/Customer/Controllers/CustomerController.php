<?php

declare(strict_types=1);

namespace App\Modules\Customer\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Customer\Models\Customer;
use App\Modules\Customer\Requests\CreateCustomerRequest;
use App\Modules\Customer\Requests\UpdateCustomerRequest;
use App\Modules\Customer\Resources\CustomerResource;
use App\Modules\Order\Resources\OrderResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Customer::query();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('company', 'like', "%{$search}%");
            });
        }

        $allowedSort = ['name', 'created_at', 'total_orders', 'total_spent'];
        $sortBy = in_array($request->get('sort_by'), $allowedSort, true)
            ? $request->get('sort_by')
            : 'created_at';
        $sortDir = $request->get('sort_dir') === 'asc' ? 'asc' : 'desc';
        $query->orderBy($sortBy, $sortDir);

        $customers = $query->paginate((int) $request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => CustomerResource::collection($customers),
            'meta' => [
                'page' => $customers->currentPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
                'last_page' => $customers->lastPage(),
            ],
        ]);
    }

    public function store(CreateCustomerRequest $request): JsonResponse
    {
        $customer = Customer::create($request->validated());

        return response()->json([
            'success' => true,
            'data' => new CustomerResource($customer),
        ], Response::HTTP_CREATED);
    }

    public function show(string $id): JsonResponse
    {
        $customer = Customer::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => new CustomerResource($customer),
        ]);
    }

    public function update(UpdateCustomerRequest $request, string $id): JsonResponse
    {
        $customer = Customer::findOrFail($id);
        $customer->update($request->validated());

        return response()->json([
            'success' => true,
            'data' => new CustomerResource($customer),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $customer = Customer::findOrFail($id);

        $activeOrders = $customer->orders()
            ->whereIn('status', ['draft', 'confirmed', 'in_production', 'ready'])
            ->count();

        if ($activeOrders > 0) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'HAS_ACTIVE_ORDERS',
                    'message' => "Tidak bisa menghapus pelanggan yang memiliki {$activeOrders} order aktif. Selesaikan atau batalkan order terlebih dahulu.",
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $customer->delete();

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Pelanggan berhasil dihapus.'],
        ]);
    }

    /**
     * List orders milik customer tertentu.
     */
    public function orders(Request $request, string $id): JsonResponse
    {
        $customer = Customer::findOrFail($id);

        $orders = $customer->orders()
            ->with(['customer', 'assignee:id,name'])
            ->orderBy('created_at', 'desc')
            ->paginate((int) $request->get('per_page', 20));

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
}
