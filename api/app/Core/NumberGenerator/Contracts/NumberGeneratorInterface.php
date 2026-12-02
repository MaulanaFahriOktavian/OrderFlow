<?php

declare(strict_types=1);

namespace App\Core\NumberGenerator\Contracts;

interface NumberGeneratorInterface
{
    /**
     * Generate nomor unik untuk tenant saat ini.
     * Format: {PREFIX}-{YYYYMM}-{NNNN}
     * Contoh: ORD-202612-0001
     */
    public function generate(): string;
}
