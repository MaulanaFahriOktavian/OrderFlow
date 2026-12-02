<?php

declare(strict_types=1);

use App\Modules\Tracking\Controllers\PublicTrackingController;
use App\Modules\Tracking\Controllers\TrackingController;
use Illuminate\Support\Facades\Route;

// Authenticated routes (untuk admin generate link)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/orders/{orderId}/tracking', [TrackingController::class, 'generate']);
    Route::delete('/orders/{orderId}/tracking', [TrackingController::class, 'revoke']);
});

// Public routes (TANPA auth) — untuk pelanggan
Route::prefix('public/track')->group(function () {
    Route::get('/{token}', [PublicTrackingController::class, 'show']);
    Route::get('/{token}/designs', [PublicTrackingController::class, 'designs']);
    Route::post('/{token}/designs/{designId}/approve', [PublicTrackingController::class, 'approveDesign']);
    Route::post('/{token}/designs/{designId}/revision', [PublicTrackingController::class, 'requestRevision']);
});