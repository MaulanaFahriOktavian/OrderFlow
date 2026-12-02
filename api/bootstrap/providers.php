<?php

use App\Providers\AppServiceProvider;
use App\Providers\FileStorageServiceProvider;
use App\Providers\NumberGeneratorServiceProvider;
use App\Providers\TenantServiceProvider;

return [
    AppServiceProvider::class,
    TenantServiceProvider::class,
    NumberGeneratorServiceProvider::class,
    FileStorageServiceProvider::class,
];
