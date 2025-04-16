// config/config.php
<?php

// Determine environment
$environment = getenv('APP_ENV') ?: 'development';

// Load database configuration
$db_config = require __DIR__ . '/database.php';
$db = $db_config[$environment];

// Return complete configuration
return [
    'app' => [
        'environment' => $environment,
        'debug' => $environment === 'development'
    ],
    'database' => $db
];