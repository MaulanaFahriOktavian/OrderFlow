<?php

declare(strict_types=1);

namespace App\Core\FileStorage\Services;

use App\Core\FileStorage\Contracts\FileStorageInterface;
use App\Core\FileStorage\Exceptions\FileStorageException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileStorageService implements FileStorageInterface
{
    /**
     * MIME types yang diizinkan.
     */
    private const ALLOWED_MIMES = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'application/zip',
        'application/x-zip-compressed',
        'application/vnd.adobe.photoshop',
        'application/postscript',
        'application/illustrator',
        'application/vnd.adobe.illustrator',
        'application/x-ai',
        'application/octet-stream',
    ];

    public function upload(
        UploadedFile $file,
        string $tenantId,
        string $ownerType,
        string $ownerId,
        ?string $subfolder = null
    ): array {
        $mime = $file->getMimeType() ?? 'application/octet-stream';
        if (!in_array($mime, self::ALLOWED_MIMES, true)) {
            throw FileStorageException::invalidMime($mime);
        }

        $maxSize = config('orderflow.upload.max_size_mb', 50) * 1024 * 1024;
        if ($file->getSize() > $maxSize) {
            throw FileStorageException::fileTooLarge($file->getSize(), $maxSize);
        }

        $disk = 'private';
        $safeOwnerType = preg_replace('/[^a-zA-Z0-9_-]/', '', $ownerType) ?: 'files';
        $folder = "tenants/{$tenantId}/{$safeOwnerType}/{$ownerId}";
        if ($subfolder) {
            $safeSub = preg_replace('/[^a-zA-Z0-9_-]/', '', $subfolder);
            if ($safeSub) {
                $folder .= "/{$safeSub}";
            }
        }

        $extension = strtolower($file->getClientOriginalExtension() ?: 'bin');
        $extension = preg_replace('/[^a-z0-9]/', '', $extension) ?: 'bin';
        $fileName = Str::uuid() . '.' . $extension;
        $path = $file->storeAs($folder, $fileName, $disk);

        return [
            'path' => $path,
            'disk' => $disk,
            'size' => $file->getSize(),
            'mime' => $mime,
        ];
    }

    public function delete(string $path, string $disk = 'private'): bool
    {
        return Storage::disk($disk)->delete($path);
    }

    public function getUrl(string $fileId): string
    {
        return route('files.download', ['id' => $fileId], false);
    }

    public function stream(
        string $path,
        string $disk = 'private',
        ?string $mime = null,
        ?string $fileName = null
    ): StreamedResponse {
        if (!Storage::disk($disk)->exists($path)) {
            throw FileStorageException::fileNotFound();
        }

        $stream = Storage::disk($disk)->readStream($path);
        $safeName = str_replace(['"', "\r", "\n"], '', $fileName ?? basename($path));

        return new StreamedResponse(function () use ($stream) {
            fpassthru($stream);
            if (is_resource($stream)) {
                fclose($stream);
            }
        }, 200, [
            'Content-Type' => $mime ?? 'application/octet-stream',
            'Content-Disposition' => "inline; filename=\"{$safeName}\"",
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
