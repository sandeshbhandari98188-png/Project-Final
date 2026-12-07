const search = document.getElementById('search');
const formBox = document.getElementById('form-box');
const form = document.getElementById('club-form');
let user;

function resetForm() {
    form.reset();
    document.getElementById('club-id').value = '';
    document.getElementById('form-title').textContent = 'Create a club';
    formBox.open = false;
}

function editClub(club) {
    formBox.hidden = false;
    formBox.open = true;
    document.getElementById('form-title').textContent = 'Edit club';
    document.getElementById('club-id').value = club.club_id;
    document.getElementById('name').value = club.name;
    document.getElementById('description').value = club.description;
    document.getElementById('requires-approval').checked = Number(club.requires_approval) === 1;
    formBox.scrollIntoView();
}

function clubCard(club) {
    const card = el('article', null, 'card');
    card.append(el('h3', club.name), el('p', club.description), el('p', club.member_count + ' member(s)'));
    card.append(link('View details', 'club-details.html?club_id=' + club.club_id, 'btn btn-light'));

    if (user.role === 'student') {
        if (club.my_status === 'approved') card.append(el('p', 'You are a member'));
        else if (club.my_status === 'pending') card.append(el('p', 'Request waiting for approval'));
        else card.append(button('Join club',
            () => act('members.php', { action: 'join', club_id: club.club_id }, loadClubs)));
    }
    if (club.can_manage) {
        card.append(button('Edit', () => editClub(club), true));
        card.append(button('Delete', () => act('clubs.php', { action: 'delete', club_id: club.club_id },
            loadClubs, 'Delete ' + club.name + '?'), true));
    }
    return card;
}

async function loadClubs() {
    const data = await load('clubs.php', { action: 'list', search: search.value.trim() });
    if (data) fill('clubs', data.clubs.map(clubCard));
}

let timer;
search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(loadClubs, 300);   // wait until the user stops typing
});

form.addEventListener('submit', async event => {
    event.preventDefault();
    const clubId = document.getElementById('club-id').value;
    const fields = {
        action: clubId ? 'update' : 'create',
        name: document.getElementById('name').value.trim(),
        description: document.getElementById('description').value.trim(),
        requires_approval: document.getElementById('requires-approval').checked ? '1' : '0'
    };
    if (clubId) fields.club_id = clubId;
    if (await act('clubs.php', fields, loadClubs)) resetForm();
});

document.getElementById('cancel').addEventListener('click', resetForm);

async function init() {
    user = await startPage();
    if (!user) return;
    formBox.hidden = user.role === 'student';
    await loadClubs();
}
init();
