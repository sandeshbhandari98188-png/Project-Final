const formBox = document.getElementById('form-box');
const form = document.getElementById('event-form');
const clubSelect = document.getElementById('club');
const field = id => document.getElementById(id);
let user;

function resetForm() {
    form.reset();
    field('event-id').value = '';
    field('form-title').textContent = 'Create an event';
    clubSelect.disabled = false;
    formBox.open = false;
}

function editEvent(event) {
    formBox.hidden = false;
    formBox.open = true;
    field('form-title').textContent = 'Edit event';
    field('event-id').value = event.event_id;
    clubSelect.value = event.club_id;
    clubSelect.disabled = true;   // an event stays with its club
    field('title').value = event.title;
    field('description').value = event.description;
    field('date').value = event.event_date.slice(0, 16).replace(' ', 'T');
    field('location').value = event.location;
    formBox.scrollIntoView();
}

async function showRegistrants(event) {
    const data = await load('event_registration.php', { action: 'list', event_id: event.event_id });
    if (!data) return;
    field('registrants').hidden = false;
    field('registrants-title').textContent = 'Registered for ' + event.title;
    fill('registrants-table', [table(['Student', 'Email', 'Registered'],
        data.registrations.map(r => [r.username, r.email, niceDate(r.registered_at)]))]);
    field('registrants').scrollIntoView();
}

function eventCard(event) {
    const card = el('article', null, 'card');
    card.append(el('h3', event.title), el('p', niceDate(event.event_date), 'date'),
        el('p', event.club_name + ' · ' + event.location), el('p', event.description));

    if (user.role === 'student') {
        if (Number(event.is_registered)) card.append(el('p', '✓ You are registered'));
        else card.append(button('Register',
            () => act('event_registration.php', { action: 'register', event_id: event.event_id }, loadEvents)));
    }
    if (event.can_manage) {
        card.append(button('Registrations', () => showRegistrants(event)));
        card.append(button('Edit', () => editEvent(event), true));
        card.append(button('Delete', () => act('events.php', { action: 'delete', event_id: event.event_id },
            loadEvents, 'Delete ' + event.title + '?'), true));
    }
    return card;
}

async function loadEvents() {
    const data = await load('events.php', { action: 'list' });
    if (data) fill('events', data.events.map(eventCard));

    if (user.role === 'student') {
        const mine = await load('event_registration.php', { action: 'mine' });
        if (!mine) return;
        field('mine').hidden = false;
        fill('mine-table', [table(['Event', 'Date', 'Location'],
            mine.registrations.map(r => [r.title, niceDate(r.event_date), r.location]))]);
    }
}

form.addEventListener('submit', async e => {
    e.preventDefault();
    const eventId = field('event-id').value;
    const fields = {
        action: eventId ? 'update' : 'create',
        title: field('title').value.trim(),
        description: field('description').value.trim(),
        event_date: field('date').value,
        location: field('location').value.trim()
    };
    if (eventId) fields.event_id = eventId;
    else fields.club_id = clubSelect.value;
    if (await act('events.php', fields, loadEvents)) resetForm();
});

field('cancel').addEventListener('click', resetForm);

async function init() {
    user = await startPage();
    if (!user) return;

    if (user.role !== 'student') {
        const data = await load('clubs.php', { action: 'list' });
        const managed = data ? data.clubs.filter(c => c.can_manage) : [];
        managed.forEach(c => clubSelect.add(new Option(c.name, c.club_id)));
        formBox.hidden = managed.length === 0;
    }
    await loadEvents();
}
init();
