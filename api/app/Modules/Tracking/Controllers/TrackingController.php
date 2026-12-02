<?php

declare(strict_types=1);

namespace App\Modules\Tracking\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Models\Order;
use App\Modules\Tracking\Models\TrackingToken;
use App\Modules\Tracking\Services\TrackingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TrackingController extends Controller
{
    public function __construct(
        private readonly TrackingService $trackingService
    ) {}

    /**
     * Generate atau get tracking link untuk order.
     */
    public function generate(Request $request, string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);

        $password = $request->input('password');

        $token = $this->trackingService->getOrCreateToken($order, $password);

        $frontendUrl = config('app.frontend_url', config('app.url'));
        $trackingUrl = $this->trackingService->generateTrackingUrl($token, $frontendUrl);

        return response()->json([
            'success' => true,
            'data' => [
                'token' => $token->token,
                'tracking_url' => $trackingUrl,
                'expires_at' => $token->expires_at->toIso8601String(),
                'has_password' => $token->requiresPassword(),
                'access_count' => $token->access_count,
                'last_accessed_at' => $token->last_accessed_at?->toIso8601String(),
            ],
        ]);
    }

    /**
     * Revoke tracking link.
     */
    public function revoke(string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);

        $token = TrackingToken::where('order_id', $order->id)->first();

        if ($token) {
            $token->update(['is_active' => false]);
        }

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Link tracking dinonaktifkan.'],
        ]);
    }
}