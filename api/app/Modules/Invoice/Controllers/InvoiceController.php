<?php

declare(strict_types=1);

namespace App\Modules\Invoice\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Invoice\Services\InvoiceService;
use App\Modules\Order\Models\Order;
use Illuminate\Http\Response;

class InvoiceController extends Controller
{
    public function __construct(
        private readonly InvoiceService $invoiceService
    ) {}

    /**
     * Preview invoice sebagai HTML.
     */
    public function preview(string $orderId): Response
    {
        $order = Order::findOrFail($orderId);
        $html = $this->invoiceService->generateHtml($order);

        return response($html)->header('Content-Type', 'text/html; charset=UTF-8');
    }
}