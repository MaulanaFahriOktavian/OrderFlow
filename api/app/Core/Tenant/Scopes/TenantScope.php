<?php

declare(strict_types=1);

namespace App\Core\Tenant\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        if (tenant()->hasWorkspace()) {
            $builder->where(
                $model->qualifyColumn('tenant_id'),
                tenant()->getWorkspaceId()
            );
        }
    }
}
