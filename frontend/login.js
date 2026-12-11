const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const message = document.getElementById('message');
const button = document.getElementById('submit-button');

document.getElementById('show-password').addEventListener('change', function () {
    passwordInput.type = this.checked ? 'text' : 'password';
});

// Show a message if the user has just registered
if (new URLSearchParams(window.location.search).get('registered') === '1') {
    showMessage(message, 'Account created. You can now log in.', 'success');
}

form.addEventListener('submit', async function (event) {
    event.preventDefault(); // stop the page reloading

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (email === '' || password === '') {
        showMessage(message, 'Please enter your email and password.', 'error');
        return;
    }

    button.disabled = true;
    const result = await apiPost('login.php', { email: email, password: password });
    button.disabled = false;

    if (result.success) {
        window.location.href = '../dashboard/dashboard.html';
    } else {
        showMessage(message, result.message, 'error');
    }
});
