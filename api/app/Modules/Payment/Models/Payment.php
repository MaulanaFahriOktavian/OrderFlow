<?php

declare(strict_types=1);

namespace App\Modules\Payment\Models;

use App\Modules\Auth\Models\User;
use App\Modules\Order\Models\Order;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Payment extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'order_id',
        'number',
        'type',
        'amount',
        'payment_method',
        'reference_number',
        'paid_at',
        'recorded_by',
        'notes',
        'receipt_path',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'paid_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    /**
     * Label type pembayaran.
     */
    public function typeLabel(): string
    {
        return match ($this->type) {
            'down_payment' => 'Uang Muka (DP)',
            'installment' => 'Cicilan',
            'final' => 'Pelunasan',
            'refund' => 'Refund',
            default => $this->type,
        };
    }

    /**
     * Label metode pembayaran.
     */
    public function methodLabel(): string
    {
        return match ($this->payment_method) {
            'cash' => 'Tunai',
            'transfer' => 'Transfer Bank',
            'qris' => 'QRIS',
            'card' => 'Kartu Kredit/Debit',
            'ewallet' => 'E-Wallet',
            'other' => 'Lainnya',
            default => $this->payment_method,
        };
    }
}