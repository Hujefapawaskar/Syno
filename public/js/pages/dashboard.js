import { showMessage } from '../components/message.js';
import { setActiveLink, setupSidebar } from '../components/sidebar.js';
import { setupThemeToggle } from '../components/themeToggle.js';
import { loadProfile } from '../services/auth.js';
import { getAccessToken, logout } from '../services/session.js';
import { slideIn } from '../utils/animations.js';
import { can, removeForbiddenElements } from '../utils/permissions.js';
import { openProducts } from '../views/products.js';
import { openUsers } from '../views/users.js';

const loader = document.querySelector('#page-loader');

// The dashboard has two screens. The part after # in the address picks one:
// index.html#products or index.html#users.
const views = {
  products: { title: 'Products', permission: 'product:view', open: openProducts },
  users: { title: 'Users', permission: 'user:view', open: openUsers },
};

start();

async function start() {
  watchSession();
  if (!getAccessToken()) return logout();

  let user;
  try {
    user = await loadProfile();
  } catch (error) {
    return showMessage(loader, {
      heading: 'h1',
      iconName: 'offline',
      title: 'Could not load your profile',
      text: error.message,
      buttonText: 'Try again',
      onClick: () => location.reload(),
    });
  }

  removeForbiddenElements();
  setupSidebar(user);
  setupThemeToggle();
  slideIn('.sidebar > *');
  openView();
  window.addEventListener('hashchange', openView);
  loader.classList.add('is-done');
}

function openView() {
  const wanted = location.hash.slice(1);
  const name = Object.hasOwn(views, wanted) ? wanted : 'products';

  const view = document.querySelector(`#${name}-view`);

  for (const key of Object.keys(views)) {
    document.querySelector(`#${key}-view`).hidden = key !== name;
  }
  document.title = `${views[name].title} · Team Store`;
  setActiveLink(name);

  if (can(views[name].permission)) views[name].open();
  else showNoAccess(view);

  slideIn(view.children);
}

// Somebody typed the address by hand. The data is never requested.
function showNoAccess(view) {
  showMessage(view, {
    heading: 'h1',
    iconName: 'lock',
    title: 'You have no access to this page',
    text: 'Your role is not allowed to see it. Ask an admin if you need it.',
    buttonText: 'Back to products',
    onClick: () => (location.hash = 'products'),
  });
}

// Two cases where this page is still on screen after a logout:
// the user logged out in another tab, or came back with the "Back" button.
function watchSession() {
  const leaveIfLoggedOut = () => {
    if (!getAccessToken()) logout();
  };
  window.addEventListener('storage', leaveIfLoggedOut);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) leaveIfLoggedOut();
  });
}
