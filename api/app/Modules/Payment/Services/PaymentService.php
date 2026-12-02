<?php

declare(strict_types=1);

namespace App\Modules\Payment\Services;

use App\Modules\Order\Models\Order;
use App\Modules\Payment\Models\Payment;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    /**
     * Catat pembayaran baru dan update order.
     */
    public function recordPayment(array $data, string $recordedBy): Payment
    {
        return DB::transaction(function () use ($data, $recordedBy) {
            $order = Order::findOrFail($data['order_id']);

            // Generate nomor pembayaran
            $numberGenerator = app('payment.number.generator');
            $number = $numberGenerator->generate();

            // Handle receipt file jika ada
            $receiptPath = null;
            if (isset($data['receipt_file']) && $data['receipt_file']) {
                $fileService = app(\App\Modules\File\Services\FileService::class);
                $file = $fileService->upload(
                    $data['receipt_file'],
                    $order->tenant_id,
                    'payment_receipts',
                    $order->id,
                    $recordedBy
                );
                $receiptPath = $file->id;
            }

            // Create payment
            $payment = Payment::create([
                'tenant_id' => $order->tenant_id,
                'order_id' => $order->id,
                'number' => $number,
                'type' => $data['type'],
                'amount' => $data['amount'],
                'payment_method' => $data['payment_method'],
                'reference_number' => $data['reference_number'] ?? null,
                'paid_at' => $data['paid_at'] ?? now(),
                'recorded_by' => $recordedBy,
                'notes' => $data['notes'] ?? null,
                'receipt_path' => $receiptPath,
            ]);

            // Update order paid_amount
            $this->recalculateOrderPayment($order);

            return $payment->load('recorder');
        });
    }

    /**
     * Recalculate paid_amount & payment_status di order.
     */
    public function recalculateOrderPayment(Order $order): void
    {
        $paidAmount = $order->payments()
            ->where('type', '!=', 'refund')
            ->sum('amount');

        $refundedAmount = $order->payments()
            ->where('type', 'refund')
            ->sum('amount');

        $netPaid = $paidAmount - $refundedAmount;

        // Determine payment status
        $totalPrice = (float) $order->total_price;
        if ($netPaid <= 0) {
            $paymentStatus = 'unpaid';
        } elseif ($netPaid >= $totalPrice) {
            $paymentStatus = 'paid';
        } else {
            $paymentStatus = 'partially_paid';
        }

        $order->update([
            'paid_amount' => $netPaid,
            'payment_status' => $paymentStatus,
        ]);
    }

    /**
     * Update pembayaran.
     */
    public function updatePayment(Payment $payment, array $data): Payment
    {
        return DB::transaction(function () use ($payment, $data) {
            $payment->update(collect($data)->except('receipt_file')->toArray());

            // Recalculate order
            $this->recalculateOrderPayment($payment->order);

            return $payment->fresh();
        });
    }

    /**
     * Hapus pembayaran (soft delete).
     */
    public function deletePayment(Payment $payment): void
    {
        DB::transaction(function () use ($payment) {
            $payment->delete();
            $this->recalculateOrderPayment($payment->order);
        });
    }
}