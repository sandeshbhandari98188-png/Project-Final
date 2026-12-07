<?php
require __DIR__ . '/helpers.php';
$user = current_user();

// Accepts "2026-12-10T18:00" (from the date picker) or "2026-12-10 18:00:00"
function event_date() {
    $value = str_replace('T', ' ', text('event_date', 19));
    if (strlen($value) === 16) {
        $value .= ':00';
    }
    $date = DateTime::createFromFormat('Y-m-d H:i:s', $value);
    if (!$date || $date->format('Y-m-d H:i:s') !== $value || $date <= new DateTime()) {
        reply(false, 'Please choose a valid date in the future.', [], 400);
    }
    return $value;
}

$select = 'SELECT e.*, c.name AS club_name, c.admin_id,
    EXISTS(SELECT 1 FROM event_registrations r WHERE r.event_id = e.event_id AND r.user_id = ?) AS is_registered
    FROM events e JOIN clubs c ON c.club_id = e.club_id';

switch (action()) {
    case 'list':   // upcoming events only
        method('GET');
        $sql = "$select WHERE e.event_date >= NOW()";
        $params = [$user['user_id']];
        if (isset($_GET['club_id'])) {
            $sql .= ' AND e.club_id = ?';
            $params[] = id('club_id');
        }
        $events = run("$sql ORDER BY e.event_date", $params)->fetchAll();
        foreach ($events as &$event) {
            $event['can_manage'] = can_manage($user, $event);
        }
        reply(true, 'OK', ['events' => $events]);

    case 'get':
        method('GET');
        $event_id = id('event_id');
        find_event($event_id);
        $event = run("$select WHERE e.event_id = ?", [$user['user_id'], $event_id])->fetch();
        $event['can_manage'] = can_manage($user, $event);
        reply(true, 'OK', ['event' => $event]);

    case 'create':
        check_csrf();
        $club = managed_club($user, id('club_id'));
        run('INSERT INTO events (club_id, title, description, event_date, location) VALUES (?, ?, ?, ?, ?)',
            [$club['club_id'], text('title', 150), text('description', 2000), event_date(), text('location', 150)]);
        reply(true, 'Event created.', ['event_id' => (int) $pdo->lastInsertId()]);

    case 'update':
        check_csrf();
        $event = find_event(id('event_id'));
        managed_club($user, $event['club_id']);
        run('UPDATE events SET title = ?, description = ?, event_date = ?, location = ? WHERE event_id = ?',
            [text('title', 150), text('description', 2000), event_date(), text('location', 150), $event['event_id']]);
        reply(true, 'Event updated.');

    case 'delete':
        check_csrf();
        $event = find_event(id('event_id'));
        managed_club($user, $event['club_id']);
        run('DELETE FROM events WHERE event_id = ?', [$event['event_id']]);
        reply(true, 'Event deleted.');

    default:
        reply(false, 'Unknown action.', [], 400);
}
