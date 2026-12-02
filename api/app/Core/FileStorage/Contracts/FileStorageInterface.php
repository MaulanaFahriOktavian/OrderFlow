<?php

declare(strict_types=1);

namespace App\Core\FileStorage\Contracts;

use Illuminate\Http\UploadedFile;
use Symfony\Component\HttpFoundation\StreamedResponse;

interface FileStorageInterface
{
    /**
     * Upload file dan simpan ke storage.
     *
     * @return array{path: string, disk: string, size: int, mime: string}
     */
    public function upload(
        UploadedFile $file,
        string $tenantId,
        string $ownerType,
        string $ownerId,
        ?string $subfolder = null
    ): array;

    /**
     * Hapus file dari storage.
     */
    public function delete(string $path, string $disk = 'private'): bool;

    /**
     * Generate URL untuk akses file (dengan validasi permission).
     */
    public function getUrl(string $fileId): string;

    /**
     * Stream file untuk download/view.
     */
    public function stream(string $path, string $disk = 'private', ?string $mime = null, ?string $fileName = null): StreamedResponse;
}
