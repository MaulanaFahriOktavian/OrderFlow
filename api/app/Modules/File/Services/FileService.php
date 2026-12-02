<?php

declare(strict_types=1);

namespace App\Modules\File\Services;

use App\Core\FileStorage\Contracts\FileStorageInterface;
use App\Modules\File\Models\File;
use Illuminate\Http\UploadedFile;

class FileService
{
    public function __construct(
        private readonly FileStorageInterface $storage
    ) {}

    public function upload(
        UploadedFile $uploadedFile,
        string $tenantId,
        string $ownerType,
        string $ownerId,
        ?string $uploadedBy = null,
        ?string $subfolder = null
    ): File {
        $result = $this->storage->upload(
            $uploadedFile,
            $tenantId,
            $ownerType,
            $ownerId,
            $subfolder
        );

        return File::create([
            'tenant_id' => $tenantId,
            'owner_type' => $ownerType,
            'owner_id' => $ownerId,
            'file_name' => $uploadedFile->getClientOriginalName(),
            'file_path' => $result['path'],
            'file_size' => $result['size'],
            'mime_type' => $result['mime'],
            'disk' => $result['disk'],
            'is_public' => false,
            'uploaded_by' => $uploadedBy,
        ]);
    }

    public function delete(File $file): bool
    {
        $this->storage->delete($file->file_path, $file->disk);
        return (bool) $file->delete();
    }
}
