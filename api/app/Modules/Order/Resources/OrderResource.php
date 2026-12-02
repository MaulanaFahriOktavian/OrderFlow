<?php

declare(strict_types=1);

namespace App\Modules\Order\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'number' => $this->number,
            'title' => $this->title,
            'status' => $this->status,
            'design_status' => $this->design_status,
            'payment_status' => $this->payment_status,
            'priority' => $this->priority,
            'product_type' => $this->product_type,
            'specification' => $this->specification,
            'notes' => $this->notes,
            'customer_notes' => $this->customer_notes,
            'subtotal' => $this->subtotal,
            'discount' => $this->discount,
            'total_price' => $this->total_price,
            'paid_amount' => $this->paid_amount,
            'remaining_amount' => $this->remainingAmount(),
            'due_date' => $this->due_date?->toDateString(),
            'is_overdue' => $this->isOverdue(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'cancelled_reason' => $this->cancelled_reason,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),

            'customer' => $this->whenLoaded('customer', fn () => [
                'id' => $this->customer->id,
                'name' => $this->customer->name,
                'phone' => $this->customer->phone,
                'company' => $this->customer->company,
            ]),
            'creator' => $this->whenLoaded('creator', fn () => [
                'id' => $this->creator->id,
                'name' => $this->creator->name,
            ]),
            'assignee' => $this->whenLoaded('assignee', fn () => $this->assignee ? [
                'id' => $this->assignee->id,
                'name' => $this->assignee->name,
            ] : null),
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
