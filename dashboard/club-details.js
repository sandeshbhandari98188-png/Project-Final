const clubId = new URLSearchParams(window.location.search).get('club_id');
let user;

async function loadClub() {
    const data = await load('clubs.php', { action: 'get', club_id: clubId });
    if (!data) return;
    const club = data.club;

    document.getElementById('page-title').textContent = club.name;
    document.getElementById('description').textContent = club.description;
    document.getElementById('info').textContent =
        'Administrator: ' + (club.admin_name || 'Not assigned') + ' · ' + club.member_count + ' member(s)';

    const actions = document.getElementById('actions');
    actions.replaceChildren();
    if (user.role === 'student') {
        if (club.my_status === 'approved' || club.my_status === 'pending') {
            if (club.my_status === 'pending') actions.append(el('p', 'Request waiting for approval'));
            actions.append(button(club.my_status === 'pending' ? 'Cancel request' : 'Leave club',
                () => act('members.php', { action: 'leave', club_id: clubId }, loadClub, 'Are you sure?'), true));
        } else {
            actions.append(button('Join club',
                () => act('members.php', { action: 'join', club_id: clubId }, loadClub)));
        }
    }
    if (club.can_manage) actions.append(link('Manage members', 'members.html?club_id=' + clubId, 'btn'));

    fill('members', data.members.map(m => el('li', m.username)));
    fill('events', data.events.map(event => {
        const card = el('article', null, 'card');
        card.append(el('h3', event.title), el('p', event.description),
            el('p', niceDate(event.event_date) + ' · ' + event.location));
        return card;
    }));
}

async function init() {
    user = await startPage();
    if (user) await loadClub();
}
init();
