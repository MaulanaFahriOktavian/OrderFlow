<?php

declare(strict_types=1);

namespace App\Modules\Payment\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreatePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'in:down_payment,installment,final,refund'],
            'amount' => ['required', 'numeric', 'min:1'],
            'payment_method' => ['required', 'in:cash,transfer,qris,card,ewallet,other'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'paid_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'receipt_file' => ['nullable', 'file', 'max:10240'], // 10MB
        ];
    }

    public function messages(): array
    {
        return [
            'type.required' => 'Jenis pembayaran wajib dipilih.',
            'amount.required' => 'Jumlah pembayaran wajib diisi.',
            'amount.min' => 'Jumlah pembayaran minimal 1.',
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
        ];
    }
}