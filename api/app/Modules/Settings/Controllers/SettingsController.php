<?php

declare(strict_types=1);

namespace App\Modules\Settings\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Workspace\Models\Workspace;
use App\Modules\Workspace\Models\WorkspaceUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class SettingsController extends Controller
{
    /**
     * Get workspace settings.
     */
    public function workspace(Request $request): JsonResponse
    {
        /** @var WorkspaceUser|null $membership */
        $membership = WorkspaceUser::where('user_id', $request->user()->id)
            ->where('workspace_id', current_tenant_id())
            ->first();

        if (!$membership) {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'NOT_FOUND', 'message' => 'Workspace tidak ditemukan.'],
            ], Response::HTTP_NOT_FOUND);
        }

        /** @var Workspace $workspace */
        $workspace = $membership->workspace;

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
                'logo_url' => $workspace->logo_path ? asset('storage/' . $workspace->logo_path) : null,
                'timezone' => $workspace->timezone,
                'locale' => $workspace->locale,
                'currency' => $workspace->currency,
                'phone' => $workspace->phone,
                'email' => $workspace->email,
                'address' => $workspace->address,
                'subscription_plan' => $workspace->subscription_plan,
            ],
        ]);
    }

    /**
     * Update workspace settings.
     */
    public function updateWorkspace(Request $request): JsonResponse
    {
        $user = $request->user();

        /** @var WorkspaceUser|null $membership */
        $membership = WorkspaceUser::where('user_id', $user->id)
            ->where('workspace_id', current_tenant_id())
            ->first();

        if (!$membership || !in_array($membership->role, ['owner', 'admin'])) {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Hanya owner/admin yang bisa mengubah pengaturan workspace.'],
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'timezone' => ['sometimes', 'string', 'max:50'],
            'logo' => ['nullable', 'image', 'max:2048'],
        ]);

        /** @var Workspace $workspace */
        $workspace = Workspace::query()->findOrFail(current_tenant_id());

        DB::transaction(function () use ($workspace, $validated, $request) {
            if ($request->hasFile('logo')) {
                $file = $request->file('logo');
                $path = $file->store("tenants/{$workspace->id}/workspace", 'public');
                $validated['logo_path'] = $path;
            }

            $workspace->update($validated);
        });

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Pengaturan workspace berhasil diperbarui.'],
        ]);
    }

    /**
     * List members.
     */
    public function members(Request $request): JsonResponse
    {
        /** @var \Illuminate\Support\Collection<int, WorkspaceUser> $memberships */
        $memberships = WorkspaceUser::query()
            ->where('workspace_id', current_tenant_id())
            ->with('user:id,name,email,phone,avatar_path,last_login_at')
            ->orderBy('role')
            ->orderBy('joined_at', 'desc')
            ->get();

        $members = $memberships->map(fn (WorkspaceUser $m) => [
            'id' => $m->id,
            'role' => $m->role,
            'status' => $m->status,
            'joined_at' => $m->joined_at?->toIso8601String(),
            'invited_at' => $m->invited_at?->toIso8601String(),
            'user' => [
                'id' => $m->user->id,
                'name' => $m->user->name,
                'email' => $m->user->email,
                'phone' => $m->user->phone,
                'avatar_url' => $m->user->avatar_path ? asset('storage/' . $m->user->avatar_path) : null,
                'last_login_at' => $m->user->last_login_at?->toIso8601String(),
            ],
        ]);

        return response()->json([
            'success' => true,
            'data' => $members,
        ]);
    }

    /**
     * Invite member.
     */
    public function inviteMember(Request $request): JsonResponse
    {
        $currentUser = $request->user();

        /** @var WorkspaceUser|null $currentMembership */
        $currentMembership = WorkspaceUser::where('user_id', $currentUser->id)
            ->where('workspace_id', current_tenant_id())
            ->first();

        if (!$currentMembership || $currentMembership->role !== 'owner') {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Hanya owner yang bisa mengundang member.'],
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', Rule::in(['admin', 'designer', 'operator'])],
        ]);

        /** @var User|null $user */
        $user = User::where('email', $validated['email'])->first();

        if ($user) {
            /** @var WorkspaceUser|null $existingMembership */
            $existingMembership = WorkspaceUser::where('workspace_id', current_tenant_id())
                ->where('user_id', $user->id)
                ->first();

            if ($existingMembership) {
                return response()->json([
                    'success' => false,
                    'error' => ['code' => 'ALREADY_MEMBER', 'message' => 'User sudah menjadi anggota workspace ini.'],
                ], Response::HTTP_UNPROCESSABLE_ENTITY);
            }
        }

        return DB::transaction(function () use ($validated, $user) {
            /** @var User $user */
            if (!$user) {
                $user = User::create([
                    'name' => explode('@', $validated['email'])[0],
                    'email' => $validated['email'],
                    'password' => Hash::make(Str::random(16)),
                ]);
            }

            /** @var WorkspaceUser $membership */
            $membership = WorkspaceUser::create([
                'workspace_id' => current_tenant_id(),
                'user_id' => $user->id,
                'role' => $validated['role'],
                'status' => 'invited',
                'invited_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $membership->id,
                    'role' => $membership->role,
                    'status' => $membership->status,
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                    ],
                ],
            ], Response::HTTP_CREATED);
        });
    }

    /**
     * Update member role.
     */
    public function updateMemberRole(Request $request, string $membershipId): JsonResponse
    {
        $currentUser = $request->user();

        /** @var WorkspaceUser|null $currentMembership */
        $currentMembership = WorkspaceUser::where('user_id', $currentUser->id)
            ->where('workspace_id', current_tenant_id())
            ->first();

        if (!$currentMembership || $currentMembership->role !== 'owner') {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Hanya owner yang bisa mengubah role member.'],
            ], Response::HTTP_FORBIDDEN);
        }

        /** @var WorkspaceUser $membership */
        $membership = WorkspaceUser::query()
            ->where('id', $membershipId)
            ->where('workspace_id', current_tenant_id())
            ->firstOrFail();

        if ($membership->role === 'owner') {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'CANNOT_CHANGE_OWNER', 'message' => 'Role owner tidak bisa diubah.'],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $validated = $request->validate([
            'role' => ['required', Rule::in(['admin', 'designer', 'operator'])],
        ]);

        $membership->update(['role' => $validated['role']]);

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Role member berhasil diubah.'],
        ]);
    }

    /**
     * Remove member.
     */
    public function removeMember(Request $request, string $membershipId): JsonResponse
    {
        $currentUser = $request->user();

        /** @var WorkspaceUser|null $currentMembership */
        $currentMembership = WorkspaceUser::where('user_id', $currentUser->id)
            ->where('workspace_id', current_tenant_id())
            ->first();

        if (!$currentMembership || $currentMembership->role !== 'owner') {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Hanya owner yang bisa menghapus member.'],
            ], Response::HTTP_FORBIDDEN);
        }

        /** @var WorkspaceUser $membership */
        $membership = WorkspaceUser::query()
            ->where('id', $membershipId)
            ->where('workspace_id', current_tenant_id())
            ->firstOrFail();

        if ($membership->role === 'owner') {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'CANNOT_REMOVE_OWNER', 'message' => 'Owner tidak bisa dihapus dari workspace.'],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        if ($membership->user_id === $currentUser->id) {
            return response()->json([
                'success' => false,
                'error' => ['code' => 'CANNOT_REMOVE_SELF', 'message' => 'Anda tidak bisa menghapus diri sendiri.'],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $membership->delete();

        return response()->json([
            'success' => true,
            'data' => ['message' => 'Member berhasil dihapus dari workspace.'],
        ]);
    }
}