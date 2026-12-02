<?php

declare(strict_types=1);

namespace App\Modules\Workspace\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;
use App\Modules\Auth\Models\User;

class WorkspaceUser extends Model
{
    use HasUuids;

    protected $fillable = [
        'workspace_id',
        'user_id',
        'role',
        'status',
        'invitation_token',
        'invited_at',
        'joined_at',
    ];

    protected function casts(): array
    {
        return [
            'invited_at' => 'datetime',
            'joined_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (WorkspaceUser $membership) {
            if (empty($membership->invitation_token) && $membership->status === 'invited') {
                $membership->invitation_token = Str::random(64);
            }
        });
    }

    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isOwner(): bool
    {
        return $this->role === 'owner';
    }

    public function accept(): void
    {
        $this->update([
            'status' => 'active',
            'joined_at' => now(),
            'invitation_token' => null,
        ]);
    }
}
