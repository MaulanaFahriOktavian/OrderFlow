<?php

declare(strict_types=1);

namespace App\Modules\Production\Models;

use App\Core\Tenant\Traits\BelongsToTenant;
use App\Modules\Auth\Models\User;
use App\Modules\Order\Models\Order;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionLog extends Model
{
    use HasUuids, BelongsToTenant;

    const UPDATED_AT = null;

    protected $fillable = [
        'tenant_id',
        'order_id',
        'actor_id',
        'from_status',
        'to_status',
        'notes',
        'duration_minutes',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}
