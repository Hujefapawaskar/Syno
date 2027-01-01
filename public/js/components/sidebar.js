import { logout } from '../services/session.js';
import { icon } from '../utils/html.js';
import { can } from '../utils/permissions.js';

const sidebar = document.querySelector('#sidebar');
const openButton = document.querySelector('#open-menu');
const closeButton = document.querySelector('#close-menu');
const overlay = document.querySelector('#sidebar-overlay');

// The rows of the "Your access" box.
const ACCESS = [
  ['product:view', 'View products'],
  ['product:add', 'Add products'],
  ['product:edit', 'Edit products'],
  ['product:delete', 'Delete products'],
  ['user:view', 'View users'],
];

export function setupSidebar(user) {
  document.querySelector('#profile-image').src = user.image;
  document.querySelector('#profile-name').textContent = `${user.firstName} ${user.lastName}`;
  document.querySelector('#profile-role').textContent = user.role;
  document.querySelector('#access-list').innerHTML = ACCESS.map(accessRow).join('');
  document.querySelector('#logout').addEventListener('click', () => logout());

  // Phones and tablets: open and close the sliding menu.
  openButton.addEventListener('click', () => toggleMenu(true));
  closeButton.addEventListener('click', () => toggleMenu(false));
  overlay.addEventListener('click', () => toggleMenu(false));
  sidebar.addEventListener('click', (event) => {
    if (event.target.closest('a')) toggleMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') toggleMenu(false);
  });
}

function accessRow([action, label]) {
  return can(action)
    ? `<li class="flex items-center gap-2.5">${icon('check', 'text-good-text')}${label}</li>`
    : `<li class="text-muted flex items-center gap-2.5">${icon('lock', 'mx-0.5 size-4')}${label}<span class="sr-only">(not allowed)</span></li>`;
}

// Highlights the link of the open screen.
export function setActiveLink(viewName) {
  sidebar.querySelectorAll('.nav-link').forEach((link) => {
    const isActive = link.getAttribute('href') === `#${viewName}`;
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function toggleMenu(isOpen) {
  if (sidebar.classList.contains('is-open') === isOpen) return;

  sidebar.classList.toggle('is-open', isOpen);
  openButton.setAttribute('aria-expanded', String(isOpen));
  (isOpen ? closeButton : openButton).focus();
}
