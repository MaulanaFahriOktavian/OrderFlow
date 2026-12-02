<?php

declare(strict_types=1);

namespace App\Modules\Payment\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Resources\OrderResource;
use App\Modules\Payment\Models\Payment;
use App\Modules\Payment\Requests\CreatePaymentRequest;
use App\Modules\Payment\Resources\PaymentResource;
use App\Modules\Payment\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PaymentController extends Controller
{
    public function __construct(
        private readonly PaymentService $paymentService
    ) {}

    /**
     * List pembayaran untuk order tertentu.
     */
    public function index(string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);

        $payments = Payment::where('order_id', $order->id)
            ->with('recorder:id,name')
            ->orderBy('paid_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => PaymentResource::collection($payments),
        ]);
    }

    /**
     * Catat pembayaran baru.
     */
    public function store(CreatePaymentRequest $request, string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);
        $user = $request->user();

        $data = $request->validated();
        $data['order_id'] = $order->id;

        // Handle file upload
        if ($request->hasFile('receipt_file')) {
            $data['receipt_file'] = $request->file('receipt_file');
        }

        $payment = $this->paymentService->recordPayment($data, $user->id);

        // Reload order untuk dapat data terbaru
        $order->load(['customer', 'items', 'creator', 'assignee']);

        return response()->json([
            'success' => true,
            'data' => [
                'payment' => new PaymentResource($payment),
                'order' => new OrderResource($order),
            ],
        ], Response::HTTP_CREATED);
    }

    /**
     * Update pembayaran.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $payment = Payment::findOrFail($id);

        $validated = $request->validate([
            'type' => ['sometimes', 'in:down_payment,installment,final,refund'],
            'amount' => ['sometimes', 'numeric', 'min:1'],
            'payment_method' => ['sometimes', 'in:cash,transfer,qris,card,ewallet,other'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'paid_at' => ['sometimes', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $payment = $this->paymentService->updatePayment($payment, $validated);

        return response()->json([
            'success' => true,
            'data' => new PaymentResource($payment),
        ]);
    }

    /**
     * Hapus pembayaran.
     */
    public function destroy(string $id): JsonResponse
    {
        $payment = Payment::findOrFail($id);

        $this->paymentService->deletePayment($payment);

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Pembayaran berhasil dihapus.'],
        ]);
    }
}