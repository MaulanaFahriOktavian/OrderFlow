<?php

declare(strict_types=1);

namespace App\Core\Tenant\Exceptions;

use RuntimeException;

class TenantAccessException extends RuntimeException
{
    public function __construct(string $message = 'User does not have access to this tenant.')
    {
        parent::__construct($message);
    }
}
