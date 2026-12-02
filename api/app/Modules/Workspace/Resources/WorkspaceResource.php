<?php

declare(strict_types=1);

namespace App\Modules\Workspace\Resources;

use App\Modules\Workspace\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Workspace
 */
class WorkspaceResource extends JsonResource
{
    private ?string $userRole = null;

    public function withRole(string $role): self
    {
        $this->userRole = $role;
        return $this;
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'logo_url' => $this->logo_path
                ? asset('storage/' . $this->logo_path)
                : null,
            'timezone' => $this->timezone,
            'locale' => $this->locale,
            'currency' => $this->currency,
            'phone' => $this->phone,
            'email' => $this->email,
            'subscription_plan' => $this->subscription_plan,
            'role' => $this->userRole,
        ];
    }
}
