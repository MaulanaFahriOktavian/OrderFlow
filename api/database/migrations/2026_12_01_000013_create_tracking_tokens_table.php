<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tracking_tokens', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->uuid('order_id');
            $table->string('token', 64)->unique();
            $table->string('password_hash', 255)->nullable();
            $table->timestamp('expires_at');
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_accessed_at')->nullable();
            $table->string('last_accessed_ip', 45)->nullable();
            $table->unsignedInteger('access_count')->default(0);
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('workspaces')->cascadeOnDelete();
            $table->foreign('order_id')->references('id')->on('orders')->cascadeOnDelete();

            $table->index('tenant_id');
            $table->index('order_id');
            $table->index('token');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tracking_tokens');
    }
};