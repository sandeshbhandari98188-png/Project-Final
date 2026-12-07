/* Shared by all dashboard pages: sidebar and small page builders. */

const message = document.getElementById('message');

// Create an element. Text is added with textContent, so it cannot run as code (XSS).
function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className;
    return node;
}

function button(label, onClick, light) {
    const node = el('button', label, light ? 'btn btn-light' : 'btn');
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
}

function link(label, href, className) {
    const node = el('a', label, className);
    node.href = href;
    return node;
}

// rows is a list of lists; each cell is text or an element
function table(headings, rows) {
    if (rows.length === 0) return el('p', 'Nothing to show yet.');
    const node = el('table');
    const head = node.createTHead().insertRow();
    headings.forEach(h => head.appendChild(el('th', h)));
    const body = node.createTBody();
    rows.forEach(cells => {
        const row = body.insertRow();
        cells.forEach(cell => row.insertCell().append(cell));
    });
    return node;
}

function fill(id, children) {
    const box = document.getElementById(id);
    box.replaceChildren(...(children.length ? children : [el('p', 'Nothing to show yet.')]));
}

// "2026-12-10 18:00:00" becomes "10 Dec 2026, 18:00"
function niceDate(value) {
    return new Date(value.replace(' ', 'T')).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

function statCards(stats) {
    const labels = {
        total_students: 'Students', total_clubs: 'Clubs',
        total_memberships: 'Memberships', upcoming_events: 'Upcoming events'
    };
    fill('stats', Object.keys(labels).map(key => {
        const card = el('div', null, 'card');
        card.append(el('div', stats[key], 'number'), el('div', labels[key]));
        return card;
    }));
}

// Send a POST, show the reply, then reload the page data
async function act(file, fields, reload, confirmText) {
    if (confirmText && !confirm(confirmText)) return false;
    const result = await apiPost(file, fields);
    showMessage(message, result.message, result.success ? 'success' : 'error');
    if (result.success && reload) await reload();
    return result.success;
}

// GET that shows an error message and returns null if it fails
async function load(file, params) {
    const result = await apiGet(file, params);
    if (result.success) return result.data;
    showMessage(message, result.message, 'error');
    return null;
}

// Every page calls this first: checks login and builds the sidebar
async function startPage() {
    const user = await requireLogin();
    if (!user) return null;

    const pages = [['dashboard.html', 'Dashboard'], ['clubs.html', 'Clubs'], ['events.html', 'Events'],
        ['members.html', user.role === 'student' ? 'My clubs' : 'Members']];
    if (user.role === 'main_admin') pages.push(['admin.html', 'Admin']);
    pages.push(['../frontend/profile.html', 'My profile']);

    const nav = el('nav');
    pages.forEach(([href, label]) => {
        const item = link(label, href);
        if (window.location.pathname.endsWith('/' + href)) item.setAttribute('aria-current', 'page');
        nav.appendChild(item);
    });

    document.getElementById('sidebar').append(
        el('strong', 'University Clubs'), el('span', 'Signed in as ' + user.username), nav,
        button('Log out', logout, true));
    return user;
}
