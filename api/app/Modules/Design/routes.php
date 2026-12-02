<?php

declare(strict_types=1);

use App\Modules\Design\Controllers\DesignController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'tenant'])->group(function () {
    Route::get('/orders/{orderId}/designs', [DesignController::class, 'index']);
    Route::post('/orders/{orderId}/designs', [DesignController::class, 'upload']);

    Route::post('/designs/{id}/submit', [DesignController::class, 'submit']);
    Route::post('/designs/{id}/approve', [DesignController::class, 'approve']);
    Route::post('/designs/{id}/revision', [DesignController::class, 'requestRevision']);
    Route::get('/designs/{id}/revisions', [DesignController::class, 'revisions']);
});
