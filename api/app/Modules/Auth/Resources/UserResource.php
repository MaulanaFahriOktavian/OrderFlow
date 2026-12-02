<?php

declare(strict_types=1);

namespace App\Modules\Auth\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'avatar_url' => $this->avatar_path
                ? asset('storage/' . $this->avatar_path)
                : null,
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'last_login_at' => $this->last_login_at?->toIso8601String(),
            'workspaces' => $this->whenLoaded('memberships', function () {
                return $this->memberships
                    ->filter(fn ($m) => $m->status === 'active')
                    ->map(function ($m) {
                        return [
                            'id' => $m->workspace->id,
                            'name' => $m->workspace->name,
                            'slug' => $m->workspace->slug,
                            'logo_url' => $m->workspace->logo_path
                                ? asset('storage/' . $m->workspace->logo_path)
                                : null,
                            'timezone' => $m->workspace->timezone,
                            'locale' => $m->workspace->locale,
                            'currency' => $m->workspace->currency,
                            'subscription_plan' => $m->workspace->subscription_plan,
                            'role' => $m->role,
                        ];
                    })
                    ->values();
            }),
        ];
    }
}
