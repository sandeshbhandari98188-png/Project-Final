<?php
require __DIR__ . '/helpers.php';
method('GET');
$user = current_user();
reply(true, 'OK', ['user' => $user, 'csrf_token' => $_SESSION['csrf_token']]);
