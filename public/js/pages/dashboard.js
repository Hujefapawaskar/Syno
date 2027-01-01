import { showMessage } from '../components/message.js';
import { setActiveLink, setupSidebar } from '../components/sidebar.js';
import { loadProfile } from '../services/auth.js';
import { getAccessToken, logout } from '../services/session.js';
import { openProducts } from '../views/products.js';

const loader = document.querySelector('#page-loader');

// The dashboard has two screens. The part after # in the address picks one:
// index.html#products or index.html#users.
const views = {
  products: { title: 'Products', open: openProducts },
  users: { title: 'Users', open: () => {} },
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
      iconName: 'offline',
      title: 'Could not load your profile',
      text: error.message,
      buttonText: 'Try again',
      onClick: () => location.reload(),
    });
  }

  setupSidebar(user);
  openView();
  window.addEventListener('hashchange', openView);
  loader.classList.add('is-done');
}

function openView() {
  const wanted = location.hash.slice(1);
  const name = Object.hasOwn(views, wanted) ? wanted : 'products';

  for (const key of Object.keys(views)) {
    document.querySelector(`#${key}-view`).hidden = key !== name;
  }
  document.title = `${views[name].title} · Team Store`;
  setActiveLink(name);
  views[name].open();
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
