<?php

declare(strict_types=1);

namespace App\Modules\Design\Models;

use App\Core\Tenant\Traits\BelongsToTenant;
use App\Modules\Auth\Models\User;
use App\Modules\File\Models\File;
use App\Modules\Order\Models\Order;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DesignFile extends Model
{
    use HasUuids, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'order_id',
        'uploaded_by',
        'version',
        'file_id',
        'status',
        'notes',
        'approved_at',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'approved_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(File::class);
    }

    public function revisions(): HasMany
    {
        return $this->hasMany(DesignRevision::class);
    }

    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    public function isDraft(): bool
    {
        return $this->status === 'draft';
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            'draft' => 'Draft',
            'submitted' => 'Menunggu Review',
            'revision_requested' => 'Revisi Diminta',
            'approved' => 'Disetujui',
            default => $this->status,
        };
    }
}
