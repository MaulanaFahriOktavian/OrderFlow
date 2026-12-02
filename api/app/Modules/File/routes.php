<?php

declare(strict_types=1);

use App\Modules\File\Controllers\FileController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/files/{id}/download', [FileController::class, 'download'])->name('files.download');
});
