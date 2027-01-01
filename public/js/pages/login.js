import { setupThemeToggle } from '../components/themeToggle.js';
import { login } from '../services/auth.js';
import { getAccessToken } from '../services/session.js';
import { moveProductWall, shake, slideIn } from '../utils/animations.js';
import { recheckWhileTyping, setLoading, validateForm } from '../utils/forms.js';

const main = document.querySelector('main');
const form = document.querySelector('#login-form');
const loginButton = document.querySelector('#login-button');
const message = document.querySelector('#login-message');
const togglePassword = document.querySelector('#toggle-password');
const demoAccounts = document.querySelector('#demo-accounts');

// Already logged in: go straight to the dashboard. If not, show the form.
if (getAccessToken()) location.replace('index.html');
else main.classList.remove('invisible');

if (new URLSearchParams(location.search).has('expired')) {
  showMessage('Your session has ended. Please log in again.');
}

setupThemeToggle();
recheckWhileTyping(form);
slideIn(main.children);
moveProductWall();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.hidden = true;
  if (!validateForm(form)) return shake(form);

  setLoading(loginButton, true);
  try {
    await login(form.username.value.trim(), form.password.value);
    location.replace('index.html');
  } catch (error) {
    showMessage(error.message);
    setLoading(loginButton, false);
    shake(form);
  }
});

togglePassword.addEventListener('click', () => {
  const show = form.password.type === 'password';
  form.password.type = show ? 'text' : 'password';
  togglePassword.setAttribute('aria-pressed', String(show));
  togglePassword.querySelector('use').setAttribute('href', `assets/icons.svg#${show ? 'eye-off' : 'eye'}`);
});

// One click listener for all demo buttons (event delegation).
demoAccounts.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  form.username.value = button.dataset.username;
  form.password.value = button.dataset.password;
  validateForm(form); // clears old error messages
  loginButton.focus();
});

function showMessage(text) {
  message.textContent = text;
  message.hidden = false;
}
