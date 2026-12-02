<?php

declare(strict_types=1);

namespace App\Modules\Invoice\Services;

use App\Modules\Order\Models\Order;
use App\Modules\Payment\Models\Payment;

class InvoiceService
{
    /**
     * Generate HTML invoice untuk preview/print.
     * Pendekatan: HTML template + browser print-to-PDF (paling ringan, tidak butuh dependency).
     */
    public function generateHtml(Order $order): string
    {
        $order->load(['customer', 'items', 'payments', 'creator', 'workspace']);
        $workspace = $order->workspace;

        ob_start();
        ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Invoice <?= htmlspecialchars($order->number) ?></title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            color: #1e293b;
            line-height: 1.5;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e2e8f0;
        }
        .workspace-name {
            font-size: 24px;
            font-weight: bold;
            color: #1e40af;
            margin-bottom: 8px;
        }
        .workspace-info {
            font-size: 12px;
            color: #64748b;
        }
        .invoice-title {
            text-align: right;
        }
        .invoice-title h1 {
            font-size: 32px;
            color: #1e40af;
            margin-bottom: 8px;
        }
        .invoice-number {
            font-size: 14px;
            color: #64748b;
        }
        .meta {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-bottom: 40px;
        }
        .meta-section h3 {
            font-size: 11px;
            text-transform: uppercase;
            color: #64748b;
            margin-bottom: 8px;
            letter-spacing: 0.5px;
        }
        .meta-section p {
            font-size: 14px;
            margin-bottom: 4px;
        }
        .meta-section .name {
            font-weight: 600;
            font-size: 16px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        thead {
            background: #f1f5f9;
        }
        th {
            text-align: left;
            padding: 12px;
            font-size: 12px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: 600;
            border-bottom: 1px solid #e2e8f0;
        }
        td {
            padding: 12px;
            font-size: 14px;
            border-bottom: 1px solid #f1f5f9;
        }
        .text-right { text-align: right; }
        .totals {
            margin-left: auto;
            width: 300px;
        }
        .totals-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            font-size: 14px;
        }
        .totals-row.total {
            border-top: 2px solid #1e293b;
            margin-top: 8px;
            padding-top: 12px;
            font-size: 18px;
            font-weight: bold;
        }
        .payment-status {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
        }
        .status-paid { background: #d1fae5; color: #065f46; }
        .status-partial { background: #fef3c7; color: #92400e; }
        .status-unpaid { background: #fee2e2; color: #991b1b; }
        .payment-history {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
        }
        .payment-history h3 {
            font-size: 14px;
            margin-bottom: 12px;
        }
        .payment-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            font-size: 13px;
            border-bottom: 1px solid #f1f5f9;
        }
        .footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            font-size: 12px;
            color: #64748b;
        }
        @media print {
            body { padding: 20px; }
            .no-print { display: none !important; }
        }
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
        }
        .print-button:hover { background: #1d4ed8; }
    </style>
</head>
<body>
    <button class="print-button no-print" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>

    <div class="header">
        <div>
            <div class="workspace-name"><?= htmlspecialchars($workspace->name) ?></div>
            <div class="workspace-info">
                <?php if ($workspace->address): ?>
                    <?= nl2br(htmlspecialchars($workspace->address)) ?><br>
                <?php endif; ?>
                <?php if ($workspace->phone): ?>
                    Telp: <?= htmlspecialchars($workspace->phone) ?><br>
                <?php endif; ?>
                <?php if ($workspace->email): ?>
                    Email: <?= htmlspecialchars($workspace->email) ?>
                <?php endif; ?>
            </div>
        </div>
        <div class="invoice-title">
            <h1>INVOICE</h1>
            <div class="invoice-number"><?= htmlspecialchars($order->number) ?></div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
                Tanggal: <?= $order->created_at->format('d F Y') ?>
            </div>
        </div>
    </div>

    <div class="meta">
        <div class="meta-section">
            <h3>Ditagihkan Kepada</h3>
            <p class="name"><?= htmlspecialchars($order->customer->name) ?></p>
            <?php if ($order->customer->company): ?>
                <p><?= htmlspecialchars($order->customer->company) ?></p>
            <?php endif; ?>
            <?php if ($order->customer->address): ?>
                <p><?= nl2br(htmlspecialchars($order->customer->address)) ?></p>
            <?php endif; ?>
            <?php if ($order->customer->phone): ?>
                <p><?= htmlspecialchars($order->customer->phone) ?></p>
            <?php endif; ?>
            <?php if ($order->customer->email): ?>
                <p><?= htmlspecialchars($order->customer->email) ?></p>
            <?php endif; ?>
        </div>
        <div class="meta-section">
            <h3>Detail Order</h3>
            <p><strong><?= htmlspecialchars($order->title) ?></strong></p>
            <p>Jenis: <?= htmlspecialchars($order->product_type) ?></p>
            <?php if ($order->due_date): ?>
                <p>Deadline: <?= $order->due_date->format('d F Y') ?></p>
            <?php endif; ?>
            <p style="margin-top: 8px;">
                Status Pembayaran:
                <?php
                    $statusClass = match($order->payment_status) {
                        'paid' => 'status-paid',
                        'partially_paid' => 'status-partial',
                        default => 'status-unpaid',
                    };
                    $statusLabel = match($order->payment_status) {
                        'paid' => 'LUNAS',
                        'partially_paid' => 'SEBAGIAN',
                        'refunded' => 'REFUND',
                        default => 'BELUM BAYAR',
                    };
                ?>
                <span class="payment-status <?= $statusClass ?>"><?= $statusLabel ?></span>
            </p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 50%;">Deskripsi</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Harga Satuan</th>
                <th class="text-right">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($order->items as $item): ?>
            <tr>
                <td>
                    <div><?= htmlspecialchars($item->description) ?></div>
                    <?php if ($item->notes): ?>
                        <div style="font-size: 12px; color: #64748b; font-style: italic;">
                            <?= htmlspecialchars($item->notes) ?>
                        </div>
                    <?php endif; ?>
                </td>
                <td class="text-right"><?= $item->quantity ?> <?= htmlspecialchars($item->unit) ?></td>
                <td class="text-right">Rp <?= number_format($item->unit_price, 0, ',', '.') ?></td>
                <td class="text-right">Rp <?= number_format($item->subtotal, 0, ',', '.') ?></td>
            </tr>
            <?php endforeach; ?>
        </tbody>
    </table>

    <div class="totals">
        <div class="totals-row">
            <span>Subtotal</span>
            <span>Rp <?= number_format($order->subtotal, 0, ',', '.') ?></span>
        </div>
        <?php if ($order->discount > 0): ?>
        <div class="totals-row">
            <span>Diskon</span>
            <span>- Rp <?= number_format($order->discount, 0, ',', '.') ?></span>
        </div>
        <?php endif; ?>
        <div class="totals-row total">
            <span>TOTAL</span>
            <span>Rp <?= number_format($order->total_price, 0, ',', '.') ?></span>
        </div>
        <div class="totals-row">
            <span>Terbayar</span>
            <span style="color: #059669;">Rp <?= number_format($order->paid_amount, 0, ',', '.') ?></span>
        </div>
        <div class="totals-row" style="font-weight: 600;">
            <span>Sisa</span>
            <span>Rp <?= number_format($order->remainingAmount(), 0, ',', '.') ?></span>
        </div>
    </div>

    <?php if ($order->payments->count() > 0): ?>
    <div class="payment-history">
        <h3>Riwayat Pembayaran</h3>
        <?php foreach ($order->payments as $payment): ?>
        <div class="payment-item">
            <div>
                <div><strong><?= htmlspecialchars($payment->number) ?></strong> — <?= htmlspecialchars($payment->typeLabel()) ?></div>
                <div style="font-size: 12px; color: #64748b;">
                    <?= $payment->paid_at->format('d M Y') ?> • <?= htmlspecialchars($payment->methodLabel()) ?>
                    <?php if ($payment->reference_number): ?>
                        • Ref: <?= htmlspecialchars($payment->reference_number) ?>
                    <?php endif; ?>
                </div>
            </div>
            <div style="font-weight: 600;">Rp <?= number_format($payment->amount, 0, ',', '.') ?></div>
        </div>
        <?php endforeach; ?>
    </div>
    <?php endif; ?>

    <?php if ($order->customer_notes): ?>
    <div style="margin-top: 30px; padding: 16px; background: #f8fafc; border-radius: 6px;">
        <h3 style="font-size: 12px; text-transform: uppercase; color: #64748b; margin-bottom: 8px;">Catatan</h3>
        <p style="font-size: 14px; white-space: pre-wrap;"><?= nl2br(htmlspecialchars($order->customer_notes)) ?></p>
    </div>
    <?php endif; ?>

    <div class="footer">
        <p>Terima kasih atas kepercayaan Anda.</p>
        <p style="margin-top: 4px;">Invoice ini digenerate otomatis oleh OrderFlow.</p>
    </div>
</body>
</html>
        <?php
        return ob_get_clean();
    }
}