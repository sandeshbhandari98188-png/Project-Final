<?php
require __DIR__ . '/helpers.php';
method('GET');
$user = current_user();

$stats = run("SELECT
    (SELECT COUNT(*) FROM users WHERE role = 'student') AS total_students,
    (SELECT COUNT(*) FROM clubs) AS total_clubs,
    (SELECT COUNT(*) FROM club_members WHERE status = 'approved') AS total_memberships,
    (SELECT COUNT(*) FROM events WHERE event_date >= NOW()) AS upcoming_events")->fetch();

// No student names here, to protect privacy
$activities = run("SELECT CONCAT('New club: ', name) AS description, created_at FROM clubs
    UNION ALL SELECT CONCAT('New event: ', title), created_at FROM events
    ORDER BY created_at DESC LIMIT 5")->fetchAll();

$events = run('SELECT e.event_id, e.title, e.event_date, e.location, c.name AS club_name
    FROM events e JOIN clubs c ON c.club_id = e.club_id
    WHERE e.event_date >= NOW() ORDER BY e.event_date LIMIT 5')->fetchAll();

reply(true, 'OK', ['stats' => $stats, 'recent_activities' => $activities, 'upcoming_events' => $events]);
