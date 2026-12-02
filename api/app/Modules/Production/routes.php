<?php

declare(strict_types=1);

use App\Modules\Production\Controllers\ProductionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'tenant'])->group(function () {
    Route::get('/production/queue', [ProductionController::class, 'queue']);
    Route::post('/production/{orderId}/start', [ProductionController::class, 'start']);
    Route::post('/production/{orderId}/complete', [ProductionController::class, 'complete']);
    Route::get('/production/{orderId}/logs', [ProductionController::class, 'logs']);
});
