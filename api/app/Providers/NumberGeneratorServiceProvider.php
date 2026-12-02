<?php

declare(strict_types=1);

namespace App\Providers;

use App\Core\NumberGenerator\Services\OrderNumberGenerator;
use App\Core\Tenant\Contracts\TenantContextInterface;
use Illuminate\Support\ServiceProvider;

class NumberGeneratorServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind('order.number.generator', function ($app) {
            return new OrderNumberGenerator(
                $app->make(TenantContextInterface::class)
            );
        });
    }

    public function boot(): void
    {
        //
    }
}
