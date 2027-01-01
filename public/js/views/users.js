import { showMessage } from '../components/message.js';
import { renderPagination } from '../components/pagination.js';
import { skeletonUserCard, skeletonUserRow, userCard, userRow } from '../components/userList.js';
import { PAGE_SIZE, SEARCH_DELAY } from '../config.js';
import { getUsers } from '../services/users.js';
import { slideIn } from '../utils/animations.js';
import { debounce } from '../utils/debounce.js';

const searchInput = document.querySelector('#user-search');
const list = document.querySelector('#user-list');
const rows = document.querySelector('#user-rows');
const cards = document.querySelector('#user-cards');
const count = document.querySelector('#user-count');
const pages = document.querySelector('#user-pages');
const message = document.querySelector('#user-message');

const state = { page: 1, search: '', users: [], total: 0, pageCount: 1 };

let isOpened = false;
let currentRequest = null;

// Works the same way as views/products.js, only without add, edit and delete.
export function openUsers() {
  if (isOpened) return;
  isOpened = true;
  searchInput.addEventListener('input', debounce(applySearch, SEARCH_DELAY));
  loadUsers();
}

async function loadUsers() {
  currentRequest?.abort();
  currentRequest = new AbortController();

  showLoading();
  try {
    Object.assign(state, await getUsers(state, currentRequest.signal)); // users, total, pageCount
    render();
    slideIn(rows.children);
    slideIn(cards.children);
  } catch (error) {
    if (error.name !== 'AbortError') showError(error.message);
  }
}

function applySearch() {
  state.search = searchInput.value.trim();
  state.page = 1;
  loadUsers();
}

function clearSearch() {
  searchInput.value = '';
  applySearch();
}

function goToPage(page) {
  state.page = page;
  loadUsers();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showLoading() {
  const isFirstLoad = state.users.length === 0;
  if (isFirstLoad) {
    message.replaceChildren();
    rows.innerHTML = skeletonUserRow.repeat(PAGE_SIZE);
    cards.innerHTML = skeletonUserCard.repeat(PAGE_SIZE);
    list.hidden = false;
  }
  list.classList.toggle('is-refreshing', !isFirstLoad);
}

function render() {
  const isEmpty = state.users.length === 0;
  list.hidden = isEmpty;
  list.classList.remove('is-refreshing');
  message.replaceChildren();

  rows.innerHTML = state.users.map(userRow).join('');
  cards.innerHTML = state.users.map(userCard).join('');
  count.textContent = isEmpty ? '' : `${state.total} ${state.total === 1 ? 'user' : 'users'}`;
  renderPagination(pages, { page: state.page, pageCount: state.pageCount, onChange: goToPage });

  if (isEmpty) {
    showMessage(message, {
      iconName: 'empty',
      title: 'No users found',
      text: 'Try another name or email.',
      buttonText: 'Clear search',
      onClick: clearSearch,
    });
  }
}

function showError(text) {
  state.users = [];
  list.hidden = true;
  count.textContent = '';
  pages.hidden = true;
  showMessage(message, {
    iconName: 'alert',
    title: 'Could not load the users',
    text,
    buttonText: 'Try again',
    onClick: loadUsers,
  });
}
