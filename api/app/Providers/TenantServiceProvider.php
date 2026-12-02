<?php

declare(strict_types=1);

namespace App\Providers;

use App\Core\Tenant\Contracts\TenantContextInterface;
use App\Core\Tenant\Services\TenantContext;
use Illuminate\Support\ServiceProvider;

class TenantServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->scoped(TenantContextInterface::class, TenantContext::class);
    }

    public function boot(): void
    {
        //
    }
}
