<?php
require __DIR__ . '/helpers.php';
$user = current_user();

switch (action()) {
    case 'mine':
        method('GET');
        require_role($user, ['student']);
        $rows = run('SELECT m.membership_id, m.club_id, c.name AS club_name, m.status, m.joined_at
            FROM club_members m JOIN clubs c ON c.club_id = m.club_id
            WHERE m.user_id = ? ORDER BY c.name', [$user['user_id']])->fetchAll();
        reply(true, 'OK', ['memberships' => $rows]);

    case 'list':
        method('GET');
        $club = managed_club($user, id('club_id'));
        $rows = run('SELECT m.membership_id, u.username, u.email, m.status, m.joined_at
            FROM club_members m JOIN users u ON u.user_id = m.user_id
            WHERE m.club_id = ? ORDER BY u.username', [$club['club_id']])->fetchAll();
        reply(true, 'OK', ['members' => $rows]);

    case 'join':
        check_csrf();
        require_role($user, ['student']);
        $club = find_club(id('club_id'));
        $status = $club['requires_approval'] ? 'pending' : 'approved';
        $existing = run('SELECT status FROM club_members WHERE club_id = ? AND user_id = ?',
            [$club['club_id'], $user['user_id']])->fetch();
        if ($existing && $existing['status'] !== 'rejected') {
            reply(false, 'You have already joined or requested this club.', [], 409);
        }
        if ($existing) {   // a rejected student may ask again
            run('UPDATE club_members SET status = ?, joined_at = NOW() WHERE club_id = ? AND user_id = ?',
                [$status, $club['club_id'], $user['user_id']]);
        } else {
            run('INSERT INTO club_members (club_id, user_id, status) VALUES (?, ?, ?)',
                [$club['club_id'], $user['user_id'], $status]);
        }
        reply(true, $status === 'pending' ? 'Request sent.' : 'Club joined.', ['status' => $status]);

    case 'leave':
        check_csrf();
        require_role($user, ['student']);
        $result = run('DELETE FROM club_members WHERE club_id = ? AND user_id = ?',
            [id('club_id'), $user['user_id']]);
        if ($result->rowCount() === 0) {
            reply(false, 'You are not in this club.', [], 404);
        }
        reply(true, 'You left the club.');

    case 'approve':
    case 'reject':
        check_csrf();
        $row = run('SELECT * FROM club_members WHERE membership_id = ?', [id('membership_id')])->fetch();
        if (!$row) {
            reply(false, 'Request not found.', [], 404);
        }
        managed_club($user, $row['club_id']);
        if ($row['status'] !== 'pending') {
            reply(false, 'This request has already been decided.', [], 409);
        }
        $status = action() === 'approve' ? 'approved' : 'rejected';
        run('UPDATE club_members SET status = ? WHERE membership_id = ?', [$status, $row['membership_id']]);
        reply(true, "Request $status.");

    default:
        reply(false, 'Unknown action.', [], 400);
}
