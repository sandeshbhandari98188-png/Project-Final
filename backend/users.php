<?php
require __DIR__ . '/helpers.php';
$user = current_user();

if (action() === 'profile') {
    method('GET');
    reply(true, 'OK', ['user' => $user]);
}

require_role($user, ['main_admin']);   // everything below is main admin only

switch (action()) {
    case 'list':
        method('GET');
        $users = run('SELECT user_id, username, email, role, status, created_at FROM users ORDER BY username')->fetchAll();
        reply(true, 'OK', ['users' => $users]);

    case 'set_role':
    case 'set_status':
        check_csrf();
        $user_id = id('user_id');
        if ($user_id === (int) $user['user_id']) {
            reply(false, 'You cannot change your own account.', [], 409);
        }
        if (!run('SELECT 1 FROM users WHERE user_id = ?', [$user_id])->fetch()) {
            reply(false, 'User not found.', [], 404);
        }
        $column = action() === 'set_role' ? 'role' : 'status';
        $allowed = $column === 'role' ? ['student', 'club_admin', 'main_admin'] : ['active', 'disabled'];
        $value = text($column, 20);
        if (!in_array($value, $allowed, true)) {
            reply(false, "Invalid $column.", [], 400);
        }
        // $column is one of two fixed words above, never user input
        run("UPDATE users SET $column = ? WHERE user_id = ?", [$value, $user_id]);
        if ($column === 'role' && $value !== 'club_admin') {
            run('UPDATE clubs SET admin_id = NULL WHERE admin_id = ?', [$user_id]);
        }
        reply(true, 'Account updated.');

    default:
        reply(false, 'Unknown action.', [], 400);
}
