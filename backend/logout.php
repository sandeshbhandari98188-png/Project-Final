<?php
require __DIR__ . '/helpers.php';
current_user();
check_csrf();

$_SESSION = [];
$p = session_get_cookie_params();
setcookie(session_name(), '', time() - 3600, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
session_destroy();
reply(true, 'Logged out.');
