const form = document.getElementById('register-form');
const message = document.getElementById('message');
const button = document.getElementById('submit-button');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirm_password');

document.getElementById('show-password').addEventListener('change', function () {
    const type = this.checked ? 'text' : 'password';
    passwordInput.type = type;
    confirmInput.type = type;
});

// Returns an error message, or an empty string if everything is valid.
// PHP must check these again, because browser checks can be bypassed.
function validate(username, email, password, confirmPassword) {
    if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) {
        return 'Username must be 3 to 30 letters, numbers or underscores.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return 'Password needs at least 8 characters, with a letter and a number.';
    }
    if (password !== confirmPassword) {
        return 'Passwords do not match.';
    }
    return '';
}

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    const error = validate(username, email, password, confirmPassword);
    if (error) {
        showMessage(message, error, 'error');
        return;
    }

    button.disabled = true;
    const result = await apiPost('register.php', {
        username: username,
        email: email,
        password: password,
        confirm_password: confirmPassword
    });
    button.disabled = false;

    if (result.success) {
        window.location.href = 'login.html?registered=1';
    } else {
        showMessage(message, result.message, 'error');
    }
});
