const clubSelect = document.getElementById('club');

// Students see their own memberships only
async function loadMine() {
    const data = await load('members.php', { action: 'mine' });
    if (!data) return;
    fill('table', [table(['Club', 'Status', 'Date', 'Action'], data.memberships.map(m => [
        link(m.club_name, 'club-details.html?club_id=' + m.club_id),
        m.status,
        niceDate(m.joined_at),
        m.status === 'rejected' ? '-' : button('Leave',
            () => act('members.php', { action: 'leave', club_id: m.club_id }, loadMine, 'Leave ' + m.club_name + '?'), true)
    ]))]);
}

function decide(action, id) {
    return act('members.php', { action: action, membership_id: id }, loadMembers);
}

// Administrators see the members of a club they manage
async function loadMembers() {
    const data = await load('members.php', { action: 'list', club_id: clubSelect.value });
    if (!data) return;
    fill('table', [table(['Student', 'Email', 'Status', 'Date', 'Action'], data.members.map(m => {
        const actions = el('div');
        if (m.status === 'pending') {
            actions.append(button('Approve', () => decide('approve', m.membership_id)),
                button('Reject', () => decide('reject', m.membership_id), true));
        }
        return [m.username, m.email, m.status, niceDate(m.joined_at), actions];
    }))]);
}

async function init() {
    const user = await startPage();
    if (!user) return;

    if (user.role === 'student') {
        document.getElementById('page-title').textContent = 'My clubs';
        await loadMine();
        return;
    }

    const data = await load('clubs.php', { action: 'list' });
    const managed = data ? data.clubs.filter(c => c.can_manage) : [];
    if (managed.length === 0) {
        fill('table', [el('p', 'You do not manage any clubs yet.')]);
        return;
    }
    managed.forEach(c => clubSelect.add(new Option(c.name, c.club_id)));
    const wanted = new URLSearchParams(window.location.search).get('club_id');
    if (managed.some(c => String(c.club_id) === wanted)) clubSelect.value = wanted;
    document.getElementById('picker').hidden = false;
    clubSelect.addEventListener('change', loadMembers);
    await loadMembers();
}
init();
