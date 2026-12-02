<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Frontend URL
    |--------------------------------------------------------------------------
    |
    | URL frontend aplikasi, digunakan untuk generate tracking link.
    |
    */
    'frontend_url' => env('APP_FRONTEND_URL', 'http://localhost:5173'),

    /*
    |--------------------------------------------------------------------------
    | Default Settings
    |--------------------------------------------------------------------------
    */
    'defaults' => [
        'timezone' => env('ORDERFLOW_DEFAULT_TIMEZONE', 'Asia/Jakarta'),
        'currency' => env('ORDERFLOW_DEFAULT_CURRENCY', 'IDR'),
        'locale' => env('ORDERFLOW_DEFAULT_LOCALE', 'id'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Token & Security
    |--------------------------------------------------------------------------
    */
    'token' => [
        'tracking_expiry_days' => (int) env('ORDERFLOW_TOKEN_EXPIRY_DAYS', 30),
        'password_min_length' => 8,
    ],

    /*
    |--------------------------------------------------------------------------
    | File Upload
    |--------------------------------------------------------------------------
    */
    'upload' => [
        'max_size_mb' => (int) env('ORDERFLOW_MAX_FILE_SIZE_MB', 50),
        'allowed_mimes' => [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf',
            'application/zip',
            'application/x-zip-compressed',
            'application/vnd.adobe.photoshop',
            'application/postscript',
            'application/illustrator',
            'application/vnd.adobe.illustrator',
            'application/x-ai',
            'application/octet-stream',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Number Format
    |--------------------------------------------------------------------------
    */
    'number' => [
        'order_prefix' => 'ORD',
        'payment_prefix' => 'PAY',
        'padding' => 4,
    ],

];