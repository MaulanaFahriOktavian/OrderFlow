<?php

declare(strict_types=1);

namespace App\Modules\Design\Services;

use App\Modules\Design\Models\DesignFile;
use App\Modules\Design\Models\DesignRevision;
use App\Modules\File\Services\FileService;
use App\Modules\Order\Models\Order;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class DesignService
{
    public function __construct(
        private readonly FileService $fileService
    ) {}

    public function uploadDesign(
        Order $order,
        UploadedFile $file,
        string $uploadedBy,
        ?string $notes = null
    ): DesignFile {
        return DB::transaction(function () use ($order, $file, $uploadedBy, $notes) {
            $lastVersion = DesignFile::where('order_id', $order->id)
                ->lockForUpdate()
                ->max('version') ?? 0;
            $nextVersion = $lastVersion + 1;

            $fileRecord = $this->fileService->upload(
                $file,
                $order->tenant_id,
                'design_files',
                $order->id,
                $uploadedBy,
                "v{$nextVersion}"
            );

            $designFile = DesignFile::create([
                'tenant_id' => $order->tenant_id,
                'order_id' => $order->id,
                'uploaded_by' => $uploadedBy,
                'version' => $nextVersion,
                'file_id' => $fileRecord->id,
                'status' => 'draft',
                'notes' => $notes,
            ]);

            $order->update(['design_status' => 'pending']);

            return $designFile->load(['file', 'uploader']);
        });
    }

    public function submitForReview(DesignFile $designFile): DesignFile
    {
        $designFile->update(['status' => 'submitted']);
        $designFile->order->update(['design_status' => 'review']);

        return $designFile;
    }

    public function approve(DesignFile $designFile, string $approvedBy): DesignFile
    {
        DB::transaction(function () use ($designFile, $approvedBy) {
            $designFile->update([
                'status' => 'approved',
                'approved_at' => now(),
                'approved_by' => $approvedBy,
            ]);

            $designFile->order->update(['design_status' => 'approved']);
        });

        return $designFile->fresh();
    }

    public function requestRevision(
        DesignFile $designFile,
        string $message,
        string $authorType,
        ?string $authorId = null,
        ?string $authorName = null
    ): DesignRevision {
        return DB::transaction(function () use ($designFile, $message, $authorType, $authorId, $authorName) {
            $revision = DesignRevision::create([
                'tenant_id' => $designFile->tenant_id,
                'design_file_id' => $designFile->id,
                'author_type' => $authorType,
                'author_id' => $authorId,
                'author_name' => $authorName,
                'message' => $message,
            ]);

            $designFile->update(['status' => 'revision_requested']);
            $designFile->order->update(['design_status' => 'revision']);

            return $revision;
        });
    }
}
