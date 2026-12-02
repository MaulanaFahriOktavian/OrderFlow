<?php

declare(strict_types=1);

namespace App\Modules\Order\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_id' => [
                'sometimes',
                'uuid',
                Rule::exists('customers', 'id')
                    ->where('tenant_id', current_tenant_id())
                    ->whereNull('deleted_at'),
            ],
            'title' => ['sometimes', 'string', 'max:200'],
            'product_type' => ['sometimes', 'string', 'max:100'],
            'specification' => ['sometimes', 'array'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'customer_notes' => ['nullable', 'string', 'max:2000'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'due_date' => ['nullable', 'date'],
            'priority' => ['sometimes', 'in:low,normal,high,urgent'],
            'assigned_to' => ['nullable', 'uuid', 'exists:users,id'],
            'items' => ['sometimes', 'array', 'min:1'],
            'items.*.id' => ['nullable', 'uuid', 'exists:order_items,id'],
            'items.*.description' => ['required_with:items', 'string', 'max:255'],
            'items.*.quantity' => ['required_with:items', 'integer', 'min:1'],
            'items.*.unit' => ['nullable', 'string', 'max:20'],
            'items.*.unit_price' => ['required_with:items', 'numeric', 'min:0'],
            'items.*.notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
