/* Shared code for talking to the PHP backend. Used by Members 1 and 3. */

// Pages live in frontend/ or dashboard/, so PHP files are one level up
const API_BASE = '../backend/';

let csrfToken = '';

async function sendRequest(url, options) {
    try {
        const response = await fetch(API_BASE + url, {
            method: 'POST'
        });
        // const response = await fetch("https://example.org/products.json");
        console.log(response);
        // console.log('endpoint:', API_BASE + url, 'options:', options, 'response:', response);
        const result = await response.json();
        result.status = response.status;
        return result;
    } catch (error) {
        // No connection, or PHP did not send valid JSON
        console.log(error);
        return {
            success: false,
            message: 'Could not reach the server. Please try again.',
            data: {},
            status: 0
        };
    }
}

// GET: read data, for example apiGet('clubs.php', { action: 'list' })
function apiGet(file, params = {}) {
    const query = new URLSearchParams(params).toString();
    return sendRequest(query ? file + '?' + query : file, { method: 'GET' });
}

// POST: change data, for example apiPost('members.php', { action: 'join', club_id: 1 })
function apiPost(file, fields = {}) {
    const body = new FormData();
    for (const key in fields) {
        body.append(key, fields[key]);
    }

    const headers = {};
    if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
    }

    return sendRequest(file, { method: 'POST', body: body, headers: headers });
}

// Use on pages that need a logged-in user
async function requireLogin() {
    const result = await apiGet('session.php');

    if (!result.success) {
        window.location.href = '../frontend/login.html';
        return null;
    }

    csrfToken = result.data.csrf_token;
    return result.data.user;
}

async function logout() {
    const result = await apiPost('logout.php');

    if (result.success) {
        window.location.href = '../frontend/login.html';
    } else {
        alert(result.message);
    }
}

function showMessage(element, text, type) {
    element.textContent = text; // textContent is safe against XSS
    element.className = 'message ' + type;
}
