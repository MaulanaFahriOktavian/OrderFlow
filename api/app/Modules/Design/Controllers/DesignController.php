<?php

declare(strict_types=1);

namespace App\Modules\Design\Controllers;

use App\Core\FileStorage\Exceptions\FileStorageException;
use App\Http\Controllers\Controller;
use App\Modules\Design\Models\DesignFile;
use App\Modules\Design\Requests\RequestRevisionRequest;
use App\Modules\Design\Requests\UploadDesignRequest;
use App\Modules\Design\Resources\DesignFileResource;
use App\Modules\Design\Resources\DesignRevisionResource;
use App\Modules\Design\Services\DesignService;
use App\Modules\Order\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DesignController extends Controller
{
    public function __construct(
        private readonly DesignService $designService
    ) {}

    public function index(string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);

        $designs = DesignFile::where('order_id', $order->id)
            ->with(['file', 'uploader', 'approver'])
            ->withCount('revisions')
            ->orderBy('version', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => DesignFileResource::collection($designs),
        ]);
    }

    public function upload(UploadDesignRequest $request, string $orderId): JsonResponse
    {
        $order = Order::findOrFail($orderId);
        $user = $request->user();

        try {
            $designFile = $this->designService->uploadDesign(
                $order,
                $request->file('file'),
                $user->id,
                $request->notes
            );
        } catch (FileStorageException $e) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'INVALID_FILE',
                    'message' => $e->getMessage(),
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return response()->json([
            'success' => true,
            'data' => new DesignFileResource($designFile->load(['file', 'uploader'])->loadCount('revisions')),
        ], Response::HTTP_CREATED);
    }

    public function submit(string $id): JsonResponse
    {
        $designFile = DesignFile::findOrFail($id);

        if (!$designFile->isDraft()) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'INVALID_STATUS',
                    'message' => 'Hanya desain dengan status draft yang bisa di-submit.',
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $designFile = $this->designService->submitForReview($designFile);

        return response()->json([
            'success' => true,
            'data' => new DesignFileResource($designFile->load(['file', 'uploader'])->loadCount('revisions')),
        ]);
    }

    public function approve(Request $request, string $id): JsonResponse
    {
        $designFile = DesignFile::findOrFail($id);
        $user = $request->user();

        $designFile = $this->designService->approve($designFile, $user->id);

        return response()->json([
            'success' => true,
            'data' => new DesignFileResource($designFile->load(['file', 'uploader', 'approver'])->loadCount('revisions')),
        ]);
    }

    public function requestRevision(RequestRevisionRequest $request, string $id): JsonResponse
    {
        $designFile = DesignFile::findOrFail($id);
        $user = $request->user();

        $revision = $this->designService->requestRevision(
            $designFile,
            $request->message,
            'internal',
            $user->id,
            $user->name
        );

        return response()->json([
            'success' => true,
            'data' => new DesignRevisionResource($revision),
        ]);
    }

    public function revisions(string $id): JsonResponse
    {
        $designFile = DesignFile::findOrFail($id);

        $revisions = $designFile->revisions()
            ->with('author')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => DesignRevisionResource::collection($revisions),
        ]);
    }
}
