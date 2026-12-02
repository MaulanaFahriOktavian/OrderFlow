<?php

declare(strict_types=1);

namespace App\Modules\Design\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RequestRevisionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'message' => ['required', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'message.required' => 'Pesan revisi wajib diisi.',
            'message.max' => 'Pesan maksimal 2000 karakter.',
        ];
    }
}
