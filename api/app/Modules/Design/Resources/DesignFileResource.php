<?php

declare(strict_types=1);

namespace App\Modules\Design\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DesignFileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'version' => $this->version,
            'status' => $this->status,
            'status_label' => $this->statusLabel(),
            'notes' => $this->notes,
            'approved_at' => $this->approved_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'uploaded_by' => $this->whenLoaded('uploader', fn () => [
                'id' => $this->uploader->id,
                'name' => $this->uploader->name,
            ]),
            'approved_by' => $this->whenLoaded('approver', fn () => $this->approver ? [
                'id' => $this->approver->id,
                'name' => $this->approver->name,
            ] : null),
            'file' => $this->whenLoaded('file', fn () => [
                'id' => $this->file->id,
                'name' => $this->file->file_name,
                'size' => $this->file->file_size,
                'human_size' => $this->file->humanSize(),
                'mime_type' => $this->file->mime_type,
                'is_image' => $this->file->isImage(),
                'is_pdf' => $this->file->isPdf(),
                'url' => route('files.download', ['id' => $this->file->id], false),
            ]),
            'revisions_count' => $this->revisions_count ?? $this->revisions->count(),
        ];
    }
}
