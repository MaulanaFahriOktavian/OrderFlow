<?php

declare(strict_types=1);

namespace App\Core\FileStorage\Exceptions;

use RuntimeException;

class FileStorageException extends RuntimeException
{
    public static function invalidMime(string $mime): self
    {
        return new self("Tipe file '{$mime}' tidak diizinkan.");
    }

    public static function fileTooLarge(int $size, int $maxSize): self
    {
        $sizeMb = round($size / 1024 / 1024, 2);
        $maxMb = round($maxSize / 1024 / 1024, 2);
        return new self("Ukuran file ({$sizeMb}MB) melebihi batas maksimal ({$maxMb}MB).");
    }

    public static function fileNotFound(): self
    {
        return new self('File tidak ditemukan.');
    }
}
