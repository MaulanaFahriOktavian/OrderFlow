<?php

declare(strict_types=1);

use App\Modules\Invoice\Controllers\InvoiceController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/orders/{orderId}/invoice', [InvoiceController::class, 'preview']);
});