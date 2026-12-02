<?php

declare(strict_types=1);

namespace App\Providers;

use App\Core\FileStorage\Contracts\FileStorageInterface;
use App\Core\FileStorage\Services\FileStorageService;
use App\Modules\File\Services\FileService;
use Illuminate\Support\ServiceProvider;

class FileStorageServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(FileStorageInterface::class, FileStorageService::class);
        $this->app->singleton(FileService::class);
    }

    public function boot(): void
    {
        //
    }
}
