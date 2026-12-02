<?php

declare(strict_types=1);

namespace App\Core\NumberGenerator\Services;

use App\Core\NumberGenerator\Contracts\NumberGeneratorInterface;
use App\Core\Tenant\Contracts\TenantContextInterface;
use App\Core\Tenant\Exceptions\TenantNotSetException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderNumberGenerator implements NumberGeneratorInterface
{
    public function __construct(
        private readonly TenantContextInterface $tenantContext
    ) {}

    public function generate(): string
    {
        $tenantId = $this->tenantContext->getWorkspaceId();
        if (!$tenantId) {
            throw new TenantNotSetException();
        }

        $now = now();
        $year = (int) $now->format('Y');
        $month = (int) $now->format('m');
        $prefix = config('orderflow.number.order_prefix', 'ORD');
        $padding = config('orderflow.number.padding', 4);

        // Atomic increment menggunakan row-level lock
        $sequence = DB::transaction(function () use ($tenantId, $year, $month, $prefix) {
            $existing = DB::table('order_number_sequences')
                ->where('tenant_id', $tenantId)
                ->where('year', $year)
                ->where('month', $month)
                ->where('prefix', $prefix)
                ->lockForUpdate()
                ->first();

            if ($existing) {
                $newNumber = $existing->last_number + 1;
                DB::table('order_number_sequences')
                    ->where('id', $existing->id)
                    ->update([
                        'last_number' => $newNumber,
                        'updated_at' => now(),
                    ]);

                return $newNumber;
            }

            DB::table('order_number_sequences')->insert([
                'id' => (string) Str::uuid(),
                'tenant_id' => $tenantId,
                'prefix' => $prefix,
                'year' => $year,
                'month' => $month,
                'last_number' => 1,
                'updated_at' => now(),
            ]);

            return 1;
        });

        return sprintf(
            '%s-%s%02d-%s',
            $prefix,
            $year,
            $month,
            str_pad((string) $sequence, $padding, '0', STR_PAD_LEFT)
        );
    }
}
