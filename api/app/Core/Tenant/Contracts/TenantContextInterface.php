<?php

declare(strict_types=1);

namespace App\Core\Tenant\Contracts;

use App\Modules\Workspace\Models\Workspace;

interface TenantContextInterface
{
    public function setWorkspace(Workspace $workspace): void;
    public function getWorkspace(): ?Workspace;
    public function getWorkspaceId(): ?string;
    public function hasWorkspace(): bool;
    public function clear(): void;
}
