<?php

declare(strict_types=1);

namespace App\Modules\Workspace\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Workspace\Models\Workspace;
use App\Modules\Workspace\Models\WorkspaceUser;
use App\Modules\Workspace\Requests\CreateWorkspaceRequest;
use App\Modules\Workspace\Resources\WorkspaceResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class WorkspaceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $memberships = WorkspaceUser::where('user_id', $user->id)
            ->where('status', 'active')
            ->with('workspace')
            ->get();

        $workspaces = $memberships->map(function ($membership) {
            return (new WorkspaceResource($membership->workspace))
                ->withRole($membership->role);
        });

        return response()->json([
            'success' => true,
            'data' => $workspaces,
        ]);
    }

    public function store(CreateWorkspaceRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $workspace = Workspace::create([
            'name' => $data['name'],
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'] ?? null,
            'address' => $data['address'] ?? null,
        ]);

        WorkspaceUser::create([
            'workspace_id' => $workspace->id,
            'user_id' => $user->id,
            'role' => 'owner',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'data' => (new WorkspaceResource($workspace))->withRole('owner'),
        ], Response::HTTP_CREATED);
    }

    public function members(Request $request, string $id): JsonResponse
    {
        $user = $request->user();

        $isMember = WorkspaceUser::where('user_id', $user->id)
            ->where('workspace_id', $id)
            ->where('status', 'active')
            ->exists();

        if (!$isMember) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'FORBIDDEN',
                    'message' => 'Anda bukan anggota workspace ini.',
                ],
            ], Response::HTTP_FORBIDDEN);
        }

        $members = WorkspaceUser::where('workspace_id', $id)
            ->with('user:id,name,email,phone,avatar_path')
            ->get()
            ->map(fn ($m) => [
                'id' => $m->id,
                'role' => $m->role,
                'status' => $m->status,
                'joined_at' => $m->joined_at?->toIso8601String(),
                'user' => [
                    'id' => $m->user->id,
                    'name' => $m->user->name,
                    'email' => $m->user->email,
                    'phone' => $m->user->phone,
                ],
            ]);

        return response()->json([
            'success' => true,
            'data' => $members,
        ]);
    }
}
