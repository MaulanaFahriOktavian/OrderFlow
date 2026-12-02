<?php

declare(strict_types=1);

namespace App\Core\Tenant\Services;

use App\Core\Tenant\Contracts\TenantContextInterface;
use App\Modules\Workspace\Models\Workspace;

class TenantContext implements TenantContextInterface
{
    private ?Workspace $workspace = null;

    public function setWorkspace(Workspace $workspace): void
    {
        $this->workspace = $workspace;
    }

    public function getWorkspace(): ?Workspace
    {
        return $this->workspace;
    }

    public function getWorkspaceId(): ?string
    {
        return $this->workspace?->id;
    }

    public function hasWorkspace(): bool
    {
        return $this->workspace !== null;
    }

    public function clear(): void
    {
        $this->workspace = null;
    }
}
