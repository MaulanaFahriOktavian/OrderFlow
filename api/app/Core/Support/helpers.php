<?php

declare(strict_types=1);

use App\Core\Tenant\Contracts\TenantContextInterface;

if (!function_exists('tenant')) {
    function tenant(): TenantContextInterface
    {
        return app(TenantContextInterface::class);
    }
}

if (!function_exists('current_workspace')) {
    function current_workspace(): ?\App\Modules\Workspace\Models\Workspace
    {
        return tenant()->getWorkspace();
    }
}

if (!function_exists('current_tenant_id')) {
    function current_tenant_id(): ?string
    {
        return tenant()->getWorkspaceId();
    }
}
