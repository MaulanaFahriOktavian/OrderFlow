<?php

declare(strict_types=1);

use App\Modules\Settings\Controllers\SettingsController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/settings/workspace', [SettingsController::class, 'workspace']);
    Route::put('/settings/workspace', [SettingsController::class, 'updateWorkspace']);

    Route::get('/settings/members', [SettingsController::class, 'members']);
    Route::post('/settings/members/invite', [SettingsController::class, 'inviteMember']);
    Route::put('/settings/members/{membershipId}/role', [SettingsController::class, 'updateMemberRole']);
    Route::delete('/settings/members/{membershipId}', [SettingsController::class, 'removeMember']);
});