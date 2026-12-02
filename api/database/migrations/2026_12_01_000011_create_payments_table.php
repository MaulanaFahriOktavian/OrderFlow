<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->uuid('order_id');
            $table->string('number', 30)->unique();
            $table->enum('type', ['down_payment', 'installment', 'final', 'refund']);
            $table->decimal('amount', 15, 2);
            $table->string('payment_method', 50); // cash, transfer, qris, card, other
            $table->string('reference_number', 100)->nullable();
            $table->timestamp('paid_at');
            $table->uuid('recorded_by');
            $table->text('notes')->nullable();
            $table->string('receipt_path', 500)->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('tenant_id')->references('id')->on('workspaces')->cascadeOnDelete();
            $table->foreign('order_id')->references('id')->on('orders')->cascadeOnDelete();
            $table->foreign('recorded_by')->references('id')->on('users')->restrictOnDelete();

            $table->index('tenant_id');
            $table->index('order_id');
            $table->index('paid_at');
            $table->index(['tenant_id', 'number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};