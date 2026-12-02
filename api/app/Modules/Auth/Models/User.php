<?php

declare(strict_types=1);

namespace App\Modules\Auth\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Modules\Workspace\Models\WorkspaceUser;
use App\Modules\Workspace\Models\Workspace;

class User extends Authenticatable
{
    use HasApiTokens, HasUuids, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'avatar_path',
        'last_login_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(WorkspaceUser::class);
    }

    public function roleIn(Workspace $workspace): ?string
    {
        $membership = WorkspaceUser::where('user_id', $this->id)
            ->where('workspace_id', $workspace->id)
            ->first();

        return $membership?->role;
    }

    public function isOwnerOf(Workspace $workspace): bool
    {
        return $this->roleIn($workspace) === 'owner';
    }
}
