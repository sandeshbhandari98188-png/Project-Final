async function init() {
    if (!await startPage()) return;
    const data = await load('dashboard_data.php');
    if (!data) return;

    statCards(data.stats);

    fill('events', data.upcoming_events.map(event => {
        const card = el('article', null, 'card');
        card.append(el('h3', event.title), el('p', event.club_name),
            el('p', niceDate(event.event_date) + ' · ' + event.location));
        return card;
    }));

    fill('activity', data.recent_activities.map(a =>
        el('li', a.description + ' (' + niceDate(a.created_at) + ')')));
}
init();
