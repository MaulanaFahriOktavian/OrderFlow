<?php

declare(strict_types=1);

namespace App\Modules\Tracking\Services;

use App\Modules\Order\Models\Order;
use App\Modules\Tracking\Models\TrackingAccessLog;
use App\Modules\Tracking\Models\TrackingToken;
use Illuminate\Support\Carbon;

class TrackingService
{
    /**
     * Generate atau get tracking token untuk order.
     */
    public function getOrCreateToken(Order $order, ?string $password = null): TrackingToken
    {
        $token = TrackingToken::where('order_id', $order->id)->first();

        if ($token) {
            // Update password jika diberikan
            if ($password !== null) {
                $token->setPassword($password);
                $token->save();
            }
            return $token;
        }

        $expiryDays = config('orderflow.token.tracking_expiry_days', 30);

        return TrackingToken::create([
            'tenant_id' => $order->tenant_id,
            'order_id' => $order->id,
            'expires_at' => Carbon::now()->addDays($expiryDays),
            'is_active' => true,
        ]);
    }

    /**
     * Validate token untuk akses publik.
     *
     * @throws \InvalidArgumentException
     */
    public function validateToken(string $tokenString): TrackingToken
    {
        $token = TrackingToken::where('token', $tokenString)
            ->with(['order.customer', 'order.items'])
            ->first();

        if (!$token) {
            throw new \InvalidArgumentException('Link tidak valid.');
        }

        if (!$token->is_active) {
            throw new \InvalidArgumentException('Link ini sudah tidak aktif.');
        }

        if (!$token->expires_at->isFuture()) {
            throw new \InvalidArgumentException('Link ini sudah kedaluwarsa.');
        }

        return $token;
    }

    /**
     * Record akses ke tracking.
     */
    public function recordAccess(
        TrackingToken $token,
        string $action,
        string $ip,
        ?string $userAgent = null,
        ?array $metadata = null
    ): void {
        TrackingAccessLog::create([
            'tracking_token_id' => $token->id,
            'ip_address' => $ip,
            'user_agent' => $userAgent,
            'action' => $action,
            'metadata' => $metadata,
            'created_at' => now(),
        ]);

        $token->recordAccess($ip, $userAgent);
    }

    /**
     * Generate URL tracking.
     */
    public function generateTrackingUrl(TrackingToken $token, string $frontendUrl): string
    {
        return rtrim($frontendUrl, '/') . '/track/' . $token->token;
    }
}