<?php

declare(strict_types=1);

namespace App\Core\Tenant\Middleware;

use App\Modules\Workspace\Models\WorkspaceUser;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'UNAUTHENTICATED',
                    'message' => 'Autentikasi diperlukan.',
                ],
            ], Response::HTTP_UNAUTHORIZED);
        }

        $workspaceId = $request->header('X-Workspace-Id');

        $query = WorkspaceUser::where('user_id', $user->id)
            ->where('status', 'active')
            ->with('workspace');

        if ($workspaceId) {
            $query->where('workspace_id', $workspaceId);
        }

        $membership = $query->first();

        if (!$membership || !$membership->workspace || !$membership->workspace->is_active) {
            return response()->json([
                'success' => false,
                'error' => [
                    'code' => 'TENANT_ACCESS_DENIED',
                    'message' => 'Anda tidak memiliki akses ke workspace ini.',
                ],
            ], Response::HTTP_FORBIDDEN);
        }

        tenant()->setWorkspace($membership->workspace);

        return $next($request);
    }
}
