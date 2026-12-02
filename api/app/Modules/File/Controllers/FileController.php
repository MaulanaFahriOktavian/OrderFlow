<?php

declare(strict_types=1);

namespace App\Modules\File\Controllers;

use App\Core\FileStorage\Contracts\FileStorageInterface;
use App\Http\Controllers\Controller;
use App\Modules\File\Models\File;
use App\Modules\Workspace\Models\WorkspaceUser;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileController extends Controller
{
    public function __construct(
        private readonly FileStorageInterface $storage
    ) {}

    public function download(Request $request, string $id): StreamedResponse
    {
        $user = $request->user();
        $file = File::findOrFail($id);

        $isMember = WorkspaceUser::where('user_id', $user->id)
            ->where('workspace_id', $file->tenant_id)
            ->where('status', 'active')
            ->exists();

        if (!$isMember) {
            abort(Response::HTTP_FORBIDDEN, 'Anda tidak memiliki akses ke file ini.');
        }

        return $this->storage->stream(
            $file->file_path,
            $file->disk,
            $file->mime_type,
            $file->file_name
        );
    }
}
