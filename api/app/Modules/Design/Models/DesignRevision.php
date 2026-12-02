<?php

declare(strict_types=1);

namespace App\Modules\Design\Models;

use App\Core\Tenant\Traits\BelongsToTenant;
use App\Modules\Auth\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignRevision extends Model
{
    use HasUuids, BelongsToTenant;

    const UPDATED_AT = null;

    protected $fillable = [
        'tenant_id',
        'design_file_id',
        'author_type',
        'author_id',
        'author_name',
        'message',
        'attachments',
    ];

    protected function casts(): array
    {
        return [
            'attachments' => 'array',
        ];
    }

    public function designFile(): BelongsTo
    {
        return $this->belongsTo(DesignFile::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function getAuthorDisplayNameAttribute(): string
    {
        if ($this->author_type === 'internal' && $this->author) {
            return $this->author->name;
        }
        return $this->author_name ?? 'Pelanggan';
    }
}
