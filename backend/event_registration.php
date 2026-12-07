<?php
require __DIR__ . '/helpers.php';
$user = current_user();

switch (action()) {
    case 'mine':
        method('GET');
        require_role($user, ['student']);
        $rows = run('SELECT r.registration_id, e.event_id, e.title, e.event_date, e.location, r.registered_at
            FROM event_registrations r JOIN events e ON e.event_id = r.event_id
            WHERE r.user_id = ? ORDER BY e.event_date', [$user['user_id']])->fetchAll();
        reply(true, 'OK', ['registrations' => $rows]);

    case 'list':
        method('GET');
        $event = find_event(id('event_id'));
        managed_club($user, $event['club_id']);
        $rows = run('SELECT u.username, u.email, r.registered_at FROM event_registrations r
            JOIN users u ON u.user_id = r.user_id WHERE r.event_id = ? ORDER BY u.username',
            [$event['event_id']])->fetchAll();
        reply(true, 'OK', ['registrations' => $rows]);

    case 'register':
        check_csrf();
        require_role($user, ['student']);
        $event = find_event(id('event_id'));
        if (strtotime($event['event_date']) <= time()) {
            reply(false, 'This event has already happened.', [], 409);
        }
        if (run('SELECT 1 FROM event_registrations WHERE event_id = ? AND user_id = ?',
                [$event['event_id'], $user['user_id']])->fetch()) {
            reply(false, 'You are already registered.', [], 409);
        }
        run('INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)',
            [$event['event_id'], $user['user_id']]);
        reply(true, 'Registered for the event.');

    default:
        reply(false, 'Unknown action.', [], 400);
}
