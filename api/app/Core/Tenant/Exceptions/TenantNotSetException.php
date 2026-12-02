<?php

declare(strict_types=1);

namespace App\Core\Tenant\Exceptions;

use RuntimeException;

class TenantNotSetException extends RuntimeException
{
    public function __construct(string $message = 'Tenant context has not been set.')
    {
        parent::__construct($message);
    }
}
