<?php

declare(strict_types=1);

namespace App\Modules\Design\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadDesignRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $maxSize = config('orderflow.upload.max_size_mb', 50) * 1024;

        return [
            'file' => ['required', 'file', "max:{$maxSize}"],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'File desain wajib diupload.',
            'file.file' => 'File tidak valid.',
            'file.max' => 'Ukuran file maksimal ' . config('orderflow.upload.max_size_mb', 50) . 'MB.',
        ];
    }
}
