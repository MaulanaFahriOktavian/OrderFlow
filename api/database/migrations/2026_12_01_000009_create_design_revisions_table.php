<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('design_revisions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->uuid('design_file_id');
            $table->enum('author_type', ['internal', 'customer']);
            $table->uuid('author_id')->nullable();
            $table->string('author_name', 100)->nullable();
            $table->text('message');
            $table->json('attachments')->nullable();
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('workspaces')->cascadeOnDelete();
            $table->foreign('design_file_id')->references('id')->on('design_files')->cascadeOnDelete();
            $table->foreign('author_id')->references('id')->on('users')->nullOnDelete();

            $table->index('tenant_id');
            $table->index('design_file_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('design_revisions');
    }
};
