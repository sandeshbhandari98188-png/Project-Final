let me;

// A drop-down that saves as soon as it changes
function chooser(options, current, label, onChange) {
    const select = el('select');
    select.setAttribute('aria-label', label);
    options.forEach(([value, text]) => select.add(new Option(text, value)));
    select.value = current;
    select.addEventListener('change', () => onChange(select.value));
    return select;
}

async function loadAdmin() {
    const [dashboard, users, clubs, events] = await Promise.all([
        load('dashboard_data.php'),
        load('users.php', { action: 'list' }),
        load('clubs.php', { action: 'list' }),
        load('events.php', { action: 'list' })
    ]);
    if (!dashboard || !users || !clubs || !events) return;

    statCards(dashboard.stats);

    const roles = [['student', 'Student'], ['club_admin', 'Club Admin'], ['main_admin', 'Main Admin']];
    const statuses = [['active', 'Active'], ['disabled', 'Disabled']];
    // reload after every change, even a failed one, so the drop-downs show the saved values
    const save = async (file, fields) => {
        await act(file, fields);
        await loadAdmin();
    };

    fill('users', [table(['Username', 'Email', 'Role', 'Status'], users.users.map(u => {
        if (u.user_id === me.user_id) return [u.username, u.email, 'Main Admin (you)', u.status];
        return [u.username, u.email,
            chooser(roles, u.role, 'Role for ' + u.username,
                role => save('users.php', { action: 'set_role', user_id: u.user_id, role: role })),
            chooser(statuses, u.status, 'Status for ' + u.username,
                status => save('users.php', { action: 'set_status', user_id: u.user_id, status: status }))];
    }))]);

    const admins = [['', 'Not assigned']].concat(
        users.users.filter(u => u.role === 'club_admin').map(u => [String(u.user_id), u.username]));

    fill('clubs', [table(['Club', 'Members', 'Administrator', 'Actions'], clubs.clubs.map(c => {
        const actions = el('div');
        actions.append(link('Memberships', 'members.html?club_id=' + c.club_id, 'btn'),
            button('Delete', () => act('clubs.php', { action: 'delete', club_id: c.club_id },
                loadAdmin, 'Delete ' + c.name + '?'), true));
        return [link(c.name, 'club-details.html?club_id=' + c.club_id), c.member_count,
            chooser(admins, c.admin_id === null ? '' : String(c.admin_id), 'Administrator for ' + c.name,
                adminId => save('clubs.php', {
                    action: 'update', club_id: c.club_id, name: c.name, description: c.description,
                    requires_approval: String(c.requires_approval), admin_id: adminId
                })),
            actions];
    }))]);

    fill('events', [table(['Event', 'Club', 'Date', 'Action'], events.events.map(e => [
        e.title, e.club_name, niceDate(e.event_date),
        button('Delete', () => act('events.php', { action: 'delete', event_id: e.event_id },
            loadAdmin, 'Delete ' + e.title + '?'), true)
    ]))]);
}

async function init() {
    me = await startPage();
    if (!me) return;
    if (me.role !== 'main_admin') {   // PHP also blocks this; this is for a better page
        window.location.href = 'dashboard.html';
        return;
    }
    await loadAdmin();
}
init();
