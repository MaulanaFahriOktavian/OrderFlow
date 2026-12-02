<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workspace_users', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('role', ['owner', 'admin', 'designer', 'operator']);
            $table->enum('status', ['invited', 'active', 'suspended'])->default('invited');
            $table->string('invitation_token', 100)->nullable()->unique();
            $table->timestamp('invited_at')->useCurrent();
            $table->timestamp('joined_at')->nullable();
            $table->timestamps();

            $table->unique(['workspace_id', 'user_id'], 'workspace_users_workspace_user_unique');
            $table->index('workspace_id');
            $table->index('user_id');
            $table->index('invitation_token');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workspace_users');
    }
};
