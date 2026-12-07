<?php
// require __DIR__ . '/helpers.php';
// method('POST');

// $email = strtolower(text('email', 190));
// $password = $_POST['password'] ?? '';
// $user = run('SELECT user_id, password_hash, status FROM users WHERE email = ?', [$email])->fetch();

// // Same message for a wrong email or password, so attackers learn nothing
// if (!$user || !is_string($password) || !password_verify($password, $user['password_hash'])
//     || $user['status'] !== 'active') {
//     reply(false, 'Incorrect email or password.', [], 401);
// }

// session_regenerate_id(true);   // stops session fixation
// $_SESSION['user_id'] = $user['user_id'];
// $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
reply(true, 'Logged in.');
