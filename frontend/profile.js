const message = document.getElementById('message');

const roleNames = {
    student: 'Student',
    club_admin: 'Club Admin',
    main_admin: 'Main Admin'
};

document.getElementById('logout-button').addEventListener('click', logout);

async function loadProfile() {
    const user = await requireLogin();
    if (!user) {
        return;
    }

    // Reply shape: data.user = { username, email, role, created_at }
    const result = await apiGet('users.php', { action: 'profile' });
    if (!result.success) {
        showMessage(message, result.message, 'error');
        return;
    }

    const profile = result.data.user;
    document.getElementById('username').textContent = profile.username;
    document.getElementById('email').textContent = profile.email;
    document.getElementById('role').textContent = roleNames[profile.role] || profile.role;
    // created_at looks like "2026-12-02 14:30:00", so keep the date part
    document.getElementById('created-at').textContent = profile.created_at.slice(0, 10);
}

loadProfile();
