<?php

declare(strict_types=1);

return [
    'defaults' => [
        'timezone' => env('ORDERFLOW_DEFAULT_TIMEZONE', 'Asia/Jakarta'),
        'currency' => env('ORDERFLOW_DEFAULT_CURRENCY', 'IDR'),
        'locale' => env('ORDERFLOW_DEFAULT_LOCALE', 'id'),
    ],

    'token' => [
        'tracking_expiry_days' => (int) env('ORDERFLOW_TOKEN_EXPIRY_DAYS', 30),
        'password_min_length' => 8,
    ],

    'upload' => [
        'max_size_mb' => (int) env('ORDERFLOW_MAX_FILE_SIZE_MB', 50),
        'allowed_mimes' => [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf',
            'application/zip',
        ],
    ],

    'number' => [
        'order_prefix' => 'ORD',
        'payment_prefix' => 'PAY',
        'padding' => 4,
    ],
];
