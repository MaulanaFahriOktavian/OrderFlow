<?php

declare(strict_types=1);

namespace App\Modules\Customer\Models;

use App\Core\Tenant\Traits\BelongsToTenant;
use App\Modules\Order\Models\Order;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Customer extends Model
{
    use HasUuids, SoftDeletes, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'name',
        'email',
        'phone',
        'company',
        'address',
        'notes',
        'tags',
        'total_orders',
        'total_spent',
    ];

    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'total_orders' => 'integer',
            'total_spent' => 'decimal:2',
        ];
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Recalculate total orders & total spent.
     * Dipanggil setiap kali ada perubahan pada order.
     */
    public function recalculateStats(): void
    {
        $stats = $this->orders()
            ->where('status', '!=', 'cancelled')
            ->selectRaw('COUNT(*) as total_orders, COALESCE(SUM(total_price), 0) as total_spent')
            ->first();

        $this->update([
            'total_orders' => $stats->total_orders ?? 0,
            'total_spent' => $stats->total_spent ?? 0,
        ]);
    }
}
