<?php

declare(strict_types=1);

namespace App\Modules\Order\Models;

use App\Core\Tenant\Traits\BelongsToTenant;
use App\Modules\Auth\Models\User;
use App\Modules\Customer\Models\Customer;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use HasUuids, SoftDeletes, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'customer_id',
        'number',
        'title',
        'status',
        'design_status',
        'payment_status',
        'priority',
        'product_type',
        'specification',
        'notes',
        'customer_notes',
        'subtotal',
        'discount',
        'total_price',
        'paid_amount',
        'due_date',
        'completed_at',
        'cancelled_at',
        'cancelled_reason',
        'created_by',
        'assigned_to',
    ];

    protected function casts(): array
    {
        return [
            'specification' => 'array',
            'subtotal' => 'decimal:2',
            'discount' => 'decimal:2',
            'total_price' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'due_date' => 'date',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class)->orderBy('sort_order');
    }

    public function isDraft(): bool
    {
        return $this->status === 'draft';
    }

    public function isCompleted(): bool
    {
        return $this->status === 'completed';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    public function isOverdue(): bool
    {
        if (!$this->due_date || $this->isCompleted() || $this->isCancelled()) {
            return false;
        }

        return $this->due_date->lt(today());
    }

    public function remainingAmount(): float
    {
        return max(0, (float) $this->total_price - (float) $this->paid_amount);
    }

    /**
     * Recalculate total price dari items.
     */
    public function recalculateTotal(): void
    {
        $subtotal = $this->items()->sum('subtotal');
        $total = (float) $subtotal - (float) $this->discount;

        $this->update([
            'subtotal' => $subtotal,
            'total_price' => max(0, $total),
        ]);
    }
}
