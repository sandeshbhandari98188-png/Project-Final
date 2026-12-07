<?php
// Database connection. These are the XAMPP defaults (user root, empty password).
date_default_timezone_set('Europe/London');

try {
    $pdo = new PDO(
        'mysql:host=127.0.0.1;dbname=university_club_db;charset=utf8mb4',
        'root',
        '',
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
    // Make MySQL use the same clock as PHP
    $pdo->exec("SET time_zone = '" . date('P') . "'");
} catch (PDOException $e) {
    error_log($e->getMessage());
    reply(false, 'Database connection failed.', [], 500);
}
