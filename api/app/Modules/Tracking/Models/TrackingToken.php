<?php

declare(strict_types=1);

namespace App\Modules\Tracking\Models;

use App\Modules\Order\Models\Order;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class TrackingToken extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id',
        'order_id',
        'token',
        'password_hash',
        'expires_at',
        'is_active',
        'last_accessed_at',
        'last_accessed_ip',
        'access_count',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'last_accessed_at' => 'datetime',
            'is_active' => 'boolean',
            'access_count' => 'integer',
        ];
    }

    protected $hidden = [
        'password_hash',
    ];

    /**
     * Boot — auto-generate token.
     */
    protected static function booted(): void
    {
        static::creating(function (TrackingToken $token) {
            if (empty($token->token)) {
                $token->token = Str::random(64);
            }
        });
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function accessLogs(): HasMany
    {
        return $this->hasMany(TrackingAccessLog::class);
    }

    /**
     * Cek apakah token masih valid.
     */
    public function isValid(): bool
    {
        return $this->is_active && $this->expires_at->isFuture();
    }

    /**
     * Cek apakah token butuh password.
     */
    public function requiresPassword(): bool
    {
        return !empty($this->password_hash);
    }

    /**
     * Verifikasi password.
     */
    public function verifyPassword(string $password): bool
    {
        if (!$this->requiresPassword()) {
            return true;
        }

        return password_verify($password, $this->password_hash);
    }

    /**
     * Set password.
     */
    public function setPassword(?string $password): void
    {
        $this->password_hash = $password ? password_hash($password, PASSWORD_BCRYPT) : null;
    }

    /**
     * Record akses.
     */
    public function recordAccess(string $ip, ?string $userAgent = null): void
    {
        $this->update([
            'last_accessed_at' => now(),
            'last_accessed_ip' => $ip,
            'access_count' => $this->access_count + 1,
        ]);
    }
}