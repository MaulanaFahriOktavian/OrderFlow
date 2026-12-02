<?php

declare(strict_types=1);

namespace App\Core\Tenant\Traits;

use App\Core\Tenant\Exceptions\TenantNotSetException;
use App\Core\Tenant\Scopes\TenantScope;
use App\Modules\Workspace\Models\Workspace;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait BelongsToTenant
{
    public static function bootBelongsToTenant(): void
    {
        static::addGlobalScope(new TenantScope());

        static::creating(function (Model $model) {
            if (empty($model->tenant_id)) {
                $tenantId = current_tenant_id();
                if (!$tenantId) {
                    throw new TenantNotSetException();
                }
                $model->tenant_id = $tenantId;
            }
        });
    }

    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class, 'tenant_id');
    }
}
