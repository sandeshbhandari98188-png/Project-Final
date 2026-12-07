<?php
// Shared functions. Every endpoint includes this file first.
ini_set('display_errors', '0');   // never show technical errors to users

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

// Send the JSON reply and stop
function reply($success, $message, $data = [], $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => $success, 'message' => $message, 'data' => (object) $data]);
    exit;
}

set_exception_handler(function ($e) {
    error_log($e->getMessage());
    if ($e instanceof PDOException && $e->getCode() === '23000') {
        reply(false, 'That already exists.', [], 409);
    }
    reply(false, 'Something went wrong on the server.', [], 500);
});

require __DIR__ . '/db.php';

// Run a prepared statement (protects against SQL injection)
function run($sql, $params = []) {
    global $pdo;
    $statement = $pdo->prepare($sql);
    $statement->execute($params);
    return $statement;
}

function method($expected) {
    if ($_SERVER['REQUEST_METHOD'] !== $expected) {
        reply(false, 'Wrong request method.', [], 405);
    }
}

function action() {
    $value = $_POST['action'] ?? $_GET['action'] ?? '';
    return is_string($value) ? $value : '';
}

// Read a text field and check its length
function text($name, $max, $required = true) {
    $value = $_POST[$name] ?? $_GET[$name] ?? '';
    $value = is_string($value) ? trim($value) : '';
    if (($required && $value === '') || mb_strlen($value) > $max) {
        reply(false, "Please check the $name field (maximum $max characters).", [], 400);
    }
    return $value;
}

function id($name) {
    $value = filter_var($_POST[$name] ?? $_GET[$name] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($value === false) {
        reply(false, "Missing or invalid $name.", [], 400);
    }
    return $value;
}

// The logged-in user, read fresh from the database each time
function current_user() {
    if (empty($_SESSION['user_id'])) {
        reply(false, 'Please log in.', [], 401);
    }
    $user = run('SELECT user_id, username, email, role, status, created_at FROM users WHERE user_id = ?',
        [$_SESSION['user_id']])->fetch();
    if (!$user || $user['status'] !== 'active') {
        $_SESSION = [];
        reply(false, 'Please log in.', [], 401);
    }
    return $user;
}

function require_role($user, $roles) {
    if (!in_array($user['role'], $roles, true)) {
        reply(false, 'You are not allowed to do that.', [], 403);
    }
}

// Every POST after login must send the CSRF token
function check_csrf() {
    method('POST');
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $sent)) {
        reply(false, 'Security check failed. Refresh the page and try again.', [], 403);
    }
}

function can_manage($user, $club) {
    return $user['role'] === 'main_admin'
        || ($user['role'] === 'club_admin' && (int) $club['admin_id'] === (int) $user['user_id']);
}

function find_club($club_id) {
    $club = run('SELECT * FROM clubs WHERE club_id = ?', [$club_id])->fetch();
    if (!$club) {
        reply(false, 'Club not found.', [], 404);
    }
    return $club;
}

// Stops unless the user manages this club
function managed_club($user, $club_id) {
    $club = find_club($club_id);
    if (!can_manage($user, $club)) {
        reply(false, 'You can only manage your own clubs.', [], 403);
    }
    return $club;
}

function find_event($event_id) {
    $event = run('SELECT e.*, c.name AS club_name, c.admin_id FROM events e
        JOIN clubs c ON c.club_id = e.club_id WHERE e.event_id = ?', [$event_id])->fetch();
    if (!$event) {
        reply(false, 'Event not found.', [], 404);
    }
    return $event;
}
