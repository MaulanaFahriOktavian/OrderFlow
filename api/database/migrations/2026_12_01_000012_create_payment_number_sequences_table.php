<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_number_sequences', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->string('prefix', 10)->default('PAY');
            $table->unsignedInteger('year');
            $table->unsignedInteger('month');
            $table->unsignedInteger('last_number')->default(0);
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->foreign('tenant_id')->references('id')->on('workspaces')->cascadeOnDelete();
            $table->unique(['tenant_id', 'year', 'month', 'prefix']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_number_sequences');
    }
};