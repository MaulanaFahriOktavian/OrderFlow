<?php

declare(strict_types=1);

namespace App\Modules\Tracking\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Design\Models\DesignFile;
use App\Modules\Design\Resources\DesignFileResource;
use App\Modules\Design\Services\DesignService;
use App\Modules\Tracking\Services\TrackingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PublicTrackingController extends Controller
{
    public function __construct(
        private readonly TrackingService $trackingService,
        private readonly DesignService $designService
    ) {}

    /**
     * Get order status untuk pelanggan (public, tanpa auth).
     */
    public function show(Request $request, string $token): JsonResponse
    {
        try {
            $trackingToken = $this->trackingService->validateToken($token);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'INVALID_TOKEN',
                    'message' => $e->getMessage(),
                ],
            ], Response::HTTP_NOT_FOUND);
        }

        // Check password jika diperlukan
        if ($trackingToken->requiresPassword()) {
            $providedPassword = $request->header('X-Tracking-Password') ?? $request->input('password');

            if (!$providedPassword || !$trackingToken->verifyPassword($providedPassword)) {
                return response()->json([
                    'success' => false,
                    'error' => [
                        'code' => 'PASSWORD_REQUIRED',
                        'message' => 'Link ini dilindungi password.',
                    ],
                ], Response::HTTP_UNAUTHORIZED);
            }
        }

        // Record access
        $this->trackingService->recordAccess(
            $trackingToken,
            'view',
            $request->ip(),
            $request->userAgent()
        );

        $order = $trackingToken->order;
        $workspace = $order->workspace;

        // Build timeline
        $timeline = $this->buildTimeline($order);

        return response()->json([
            'success' => true,
            'data' => [
                'order' => [
                    'number' => $order->number,
                    'title' => $order->title,
                    'status' => $order->status,
                    'design_status' => $order->design_status,
                    'payment_status' => $order->payment_status,
                    'total_price' => $order->total_price,
                    'paid_amount' => $order->paid_amount,
                    'remaining_amount' => $order->remainingAmount(),
                    'due_date' => $order->due_date?->toDateString(),
                    'completed_at' => $order->completed_at?->toIso8601String(),
                    'customer_notes' => $order->customer_notes,
                    'timeline' => $timeline,
                ],
                'workspace' => [
                    'name' => $workspace->name,
                    'logo_url' => $workspace->logo_path
                        ? asset('storage/' . $workspace->logo_path)
                        : null,
                    'phone' => $workspace->phone,
                    'email' => $workspace->email,
                    'address' => $workspace->address,
                ],
                'requires_password' => false, // Sudah verified di atas
            ],
        ]);
    }

    /**
     * Get designs untuk approval (public).
     */
    public function designs(Request $request, string $token): JsonResponse
    {
        try {
            $trackingToken = $this->trackingService->validateToken($token);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'INVALID_TOKEN', 'message' => $e->getMessage()],
            ], Response::HTTP_NOT_FOUND);
        }

        if ($trackingToken->requiresPassword()) {
            $password = $request->header('X-Tracking-Password') ?? $request->input('password');
            if (!$trackingToken->verifyPassword($password ?? '')) {
                return response()->json([
                    'success' => false,
                    'error' => ['code' => 'PASSWORD_REQUIRED', 'message' => 'Password diperlukan.'],
                ], Response::HTTP_UNAUTHORIZED);
            }
        }

        $order = $trackingToken->order;

        $designs = DesignFile::where('order_id', $order->id)
            ->with(['file', 'uploader'])
            ->orderBy('version', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => DesignFileResource::collection($designs),
        ]);
    }

    /**
     * Approve design (public).
     */
    public function approveDesign(Request $request, string $token, string $designId): JsonResponse
    {
        try {
            $trackingToken = $this->trackingService->validateToken($token);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'INVALID_TOKEN', 'message' => $e->getMessage()],
            ], Response::HTTP_NOT_FOUND);
        }

        if ($trackingToken->requiresPassword()) {
            $password = $request->header('X-Tracking-Password') ?? $request->input('password');
            if (!$trackingToken->verifyPassword($password ?? '')) {
                return response()->json([
                    'success' => false,
                    'error' => ['code' => 'PASSWORD_REQUIRED', 'message' => 'Password diperlukan.'],
                ], Response::HTTP_UNAUTHORIZED);
            }
        }

        $designFile = DesignFile::where('id', $designId)
            ->where('order_id', $trackingToken->order_id)
            ->firstOrFail();

        // Approve sebagai "customer"
        $this->designService->approve($designFile, $trackingToken->id);

        // Record access
        $this->trackingService->recordAccess(
            $trackingToken,
            'approve',
            $request->ip(),
            $request->userAgent(),
            ['design_id' => $designId]
        );

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Desain berhasil disetujui.'],
        ]);
    }

    /**
     * Request revision (public).
     */
    public function requestRevision(Request $request, string $token, string $designId): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
            'password' => ['nullable', 'string'],
        ]);

        try {
            $trackingToken = $this->trackingService->validateToken($token);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'INVALID_TOKEN', 'message' => $e->getMessage()],
            ], Response::HTTP_NOT_FOUND);
        }

        if ($trackingToken->requiresPassword()) {
            if (!$trackingToken->verifyPassword($validated['password'] ?? '')) {
                return response()->json([
                    'success' => false,
                    'error' => ['code' => 'PASSWORD_REQUIRED', 'message' => 'Password diperlukan.'],
                ], Response::HTTP_UNAUTHORIZED);
            }
        }

        $designFile = DesignFile::where('id', $designId)
            ->where('order_id', $trackingToken->order_id)
            ->firstOrFail();

        $this->designService->requestRevision(
            $designFile,
            $validated['message'],
            'customer',
            null,
            'Pelanggan'
        );

        $this->trackingService->recordAccess(
            $trackingToken,
            'request_revision',
            $request->ip(),
            $request->userAgent(),
            ['design_id' => $designId]
        );

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Permintaan revisi berhasil dikirim.'],
        ]);
    }

    /**
     * Build timeline untuk ditampilkan ke pelanggan.
     */
    private function buildTimeline($order): array
    {
        $timeline = [];

        $statusLabels = [
            'draft' => 'Order diterima',
            'confirmed' => 'Order dikonfirmasi',
            'in_production' => 'Sedang diproduksi',
            'ready' => 'Siap diambil/dikirim',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
        ];

        // Order created
        $timeline[] = [
            'status' => 'created',
            'label' => 'Order diterima',
            'timestamp' => $order->created_at->toIso8601String(),
            'completed' => true,
        ];

        // Confirmed
        if (in_array($order->status, ['confirmed', 'in_production', 'ready', 'completed'])) {
            $timeline[] = [
                'status' => 'confirmed',
                'label' => $statusLabels['confirmed'],
                'timestamp' => $order->updated_at->toIso8601String(),
                'completed' => true,
            ];
        }

        // In production
        if (in_array($order->status, ['in_production', 'ready', 'completed'])) {
            $timeline[] = [
                'status' => 'in_production',
                'label' => $statusLabels['in_production'],
                'timestamp' => $order->updated_at->toIso8601String(),
                'completed' => true,
            ];
        }

        // Ready
        if (in_array($order->status, ['ready', 'completed'])) {
            $timeline[] = [
                'status' => 'ready',
                'label' => $statusLabels['ready'],
                'timestamp' => $order->updated_at->toIso8601String(),
                'completed' => true,
            ];
        }

        // Completed
        if ($order->status === 'completed') {
            $timeline[] = [
                'status' => 'completed',
                'label' => $statusLabels['completed'],
                'timestamp' => $order->completed_at?->toIso8601String() ?? $order->updated_at->toIso8601String(),
                'completed' => true,
            ];
        }

        // Cancelled
        if ($order->status === 'cancelled') {
            $timeline[] = [
                'status' => 'cancelled',
                'label' => $statusLabels['cancelled'],
                'timestamp' => $order->cancelled_at?->toIso8601String() ?? $order->updated_at->toIso8601String(),
                'completed' => true,
            ];
        }

        return $timeline;
    }
}