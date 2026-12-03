<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

require base_path('app/Modules/Auth/routes.php');
require base_path('app/Modules/Workspace/routes.php');
require base_path('app/Modules/Customer/routes.php');
require base_path('app/Modules/Order/routes.php');
require base_path('app/Modules/File/routes.php');
require base_path('app/Modules/Design/routes.php');
require base_path('app/Modules/Production/routes.php');
require base_path('app/Modules/Payment/routes.php');
require base_path('app/Modules/Tracking/routes.php');
require base_path('app/Modules/Invoice/routes.php');
require base_path('app/Modules/Report/routes.php');
require base_path('app/Modules/Settings/routes.php');

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'timestamp' => now()->toIso8601String(),
]));