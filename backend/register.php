<?php
require __DIR__ . '/helpers.php';
method('POST');

$username = text('username', 30);
$email = strtolower(text('email', 190));
$password = $_POST['password'] ?? '';
$confirm = $_POST['confirm_password'] ?? '';

if (!preg_match('/^[A-Za-z0-9_]{3,30}$/', $username)) {
    reply(false, 'Username must be 3 to 30 letters, numbers or underscores.', [], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply(false, 'Please enter a valid email address.', [], 400);
}
// bcrypt only uses the first 72 bytes of a password
if (!is_string($password) || strlen($password) < 8 || strlen($password) > 72
    || !preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
    reply(false, 'Password needs 8 to 72 characters, with a letter and a number.', [], 400);
}
if ($password !== $confirm) {
    reply(false, 'Passwords do not match.', [], 400);
}
if (run('SELECT 1 FROM users WHERE username = ? OR email = ?', [$username, $email])->fetch()) {
    reply(false, 'That username or email is already used.', [], 409);
}

// New accounts are always students (the role column default)
run('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [$username, $email, password_hash($password, PASSWORD_DEFAULT)]);
reply(true, 'Account created.');
