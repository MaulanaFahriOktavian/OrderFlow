<?php

declare(strict_types=1);

use App\Modules\Report\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/reports/orders', [ReportController::class, 'orders']);
    Route::get('/reports/revenue', [ReportController::class, 'revenue']);
    Route::get('/reports/production', [ReportController::class, 'production']);
});