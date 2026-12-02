<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tracking_access_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tracking_token_id');
            $table->string('ip_address', 45);
            $table->text('user_agent')->nullable();
            $table->string('action', 50); // view, approve, request_revision
            $table->json('metadata')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('tracking_token_id')
                ->references('id')
                ->on('tracking_tokens')
                ->cascadeOnDelete();

            $table->index('tracking_token_id');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tracking_access_logs');
    }
};