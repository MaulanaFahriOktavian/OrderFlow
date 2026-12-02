<?php

declare(strict_types=1);

namespace App\Modules\Tracking\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrackingAccessLog extends Model
{
    use HasUuids;

    const UPDATED_AT = null;

    public $timestamps = false;

    protected $fillable = [
        'tracking_token_id',
        'ip_address',
        'user_agent',
        'action',
        'metadata',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'metadata' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function token(): BelongsTo
    {
        return $this->belongsTo(TrackingToken::class, 'tracking_token_id');
    }
}