<?php
require __DIR__ . '/helpers.php';
$user = current_user();

$select = "SELECT c.*, u.username AS admin_name,
    (SELECT COUNT(*) FROM club_members m WHERE m.club_id = c.club_id AND m.status = 'approved') AS member_count,
    (SELECT status FROM club_members m WHERE m.club_id = c.club_id AND m.user_id = ?) AS my_status
    FROM clubs c LEFT JOIN users u ON u.user_id = c.admin_id";

switch (action()) {
    case 'list':
        method('GET');
        $search = '%' . addcslashes(text('search', 100, false), '%_\\') . '%';
        $clubs = run("$select WHERE c.name LIKE ? OR c.description LIKE ? ORDER BY c.name",
            [$user['user_id'], $search, $search])->fetchAll();
        foreach ($clubs as &$club) {
            $club['can_manage'] = can_manage($user, $club);
        }
        reply(true, 'OK', ['clubs' => $clubs]);

    case 'get':
        method('GET');
        $club_id = id('club_id');
        find_club($club_id);
        $club = run("$select WHERE c.club_id = ?", [$user['user_id'], $club_id])->fetch();
        $club['can_manage'] = can_manage($user, $club);
        // Names only: email addresses are not shared here
        $members = run("SELECT u.username FROM club_members m JOIN users u ON u.user_id = m.user_id
            WHERE m.club_id = ? AND m.status = 'approved' ORDER BY u.username", [$club_id])->fetchAll();
        $events = run('SELECT * FROM events WHERE club_id = ? AND event_date >= NOW() ORDER BY event_date',
            [$club_id])->fetchAll();
        reply(true, 'OK', ['club' => $club, 'members' => $members, 'events' => $events]);

    case 'create':
        check_csrf();
        require_role($user, ['club_admin', 'main_admin']);
        run('INSERT INTO clubs (name, description, admin_id, requires_approval) VALUES (?, ?, ?, ?)',
            [text('name', 100), text('description', 2000), $user['user_id'],
             ($_POST['requires_approval'] ?? '0') === '1' ? 1 : 0]);
        reply(true, 'Club created.', ['club_id' => (int) $pdo->lastInsertId()]);

    case 'update':
        check_csrf();
        $club = managed_club($user, id('club_id'));
        $admin_id = $club['admin_id'];
        if ($user['role'] === 'main_admin' && isset($_POST['admin_id'])) {
            $admin_id = $_POST['admin_id'] === '' ? null : id('admin_id');
            if ($admin_id !== null && !run("SELECT 1 FROM users WHERE user_id = ? AND role = 'club_admin'",
                    [$admin_id])->fetch()) {
                reply(false, 'The new administrator must be a Club Admin.', [], 400);
            }
        }
        run('UPDATE clubs SET name = ?, description = ?, requires_approval = ?, admin_id = ? WHERE club_id = ?',
            [text('name', 100), text('description', 2000),
             ($_POST['requires_approval'] ?? '0') === '1' ? 1 : 0, $admin_id, $club['club_id']]);
        reply(true, 'Club updated.');

    case 'delete':
        check_csrf();
        $club = managed_club($user, id('club_id'));
        if (run('SELECT 1 FROM events WHERE club_id = ? AND event_date >= NOW()', [$club['club_id']])->fetch()) {
            reply(false, 'Delete the upcoming events first.', [], 409);
        }
        run('DELETE FROM clubs WHERE club_id = ?', [$club['club_id']]);
        reply(true, 'Club deleted.');

    default:
        reply(false, 'Unknown action.', [], 400);
}
