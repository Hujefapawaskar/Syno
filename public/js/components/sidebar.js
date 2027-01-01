import { logout } from '../services/session.js';

const sidebar = document.querySelector('#sidebar');
const openButton = document.querySelector('#open-menu');
const closeButton = document.querySelector('#close-menu');
const overlay = document.querySelector('#sidebar-overlay');

export function setupSidebar(user) {
  document.querySelector('#profile-image').src = user.image;
  document.querySelector('#profile-name').textContent = `${user.firstName} ${user.lastName}`;
  document.querySelector('#profile-role').textContent = user.role;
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
