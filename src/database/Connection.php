// src/Database/Connection.php
<?php

namespace YourNamespace\Database;

class Connection {
    private static $instance = null;
    private $pdo;
    
    private function __construct() {
        $config = require __DIR__ . '/../../config/config.php';
        $db = $config['database'];
        
        $dsn = "mysql:host={$db['host']};dbname={$db['name']};charset={$db['charset']}";
        
        try {
            $this->pdo = new \PDO($dsn, $db['user'], $db['pass'], $db['options']);
        } catch (\PDOException $e) {
            // Log error appropriately
            error_log('Database connection failed: ' . $e->getMessage());
            throw new \Exception('Database connection failed. See error log for details.');
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function getPdo() {
        return $this->pdo;
    }
}