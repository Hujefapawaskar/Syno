import { showMessage } from '../components/message.js';
import { productCard, productRow, skeletonCard, skeletonRow } from '../components/productList.js';
import { PAGE_SIZE, SEARCH_DELAY } from '../config.js';
import { getCategories, getProducts } from '../services/products.js';
import { debounce } from '../utils/debounce.js';
import { formatCategory } from '../utils/format.js';
import { escapeHtml } from '../utils/html.js';

const filters = document.querySelector('#product-filters');
const layoutButtons = document.querySelector('#layout-buttons');
const list = document.querySelector('#product-list');
const rows = document.querySelector('#product-rows');
const cards = document.querySelector('#product-cards');
const message = document.querySelector('#product-message');

// Everything this screen needs to draw itself.
const state = {
  page: 1,
  search: '',
  category: '',
  sort: '',
  products: [],
};

let isOpened = false;
let currentRequest = null;

// Runs every time the Products screen opens. The setup happens only once, so
// your page and filters are still there when you come back from Users.
export function openProducts() {
  if (isOpened) return;
  isOpened = true;

  filters.search.addEventListener('input', debounce(applyFilters, SEARCH_DELAY));
  filters.category.addEventListener('change', applyFilters);
  filters.sort.addEventListener('change', applyFilters);
  filters.addEventListener('submit', (event) => event.preventDefault());
  layoutButtons.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) setLayout(button.value);
  });

  setLayout(localStorage.getItem('layout') ?? 'table');
  loadCategories();
  loadProducts();
}

/* ---------- Loading ---------- */

async function loadProducts() {
  currentRequest?.abort(); // a slow old answer must not replace a newer one
  currentRequest = new AbortController();

  showLoading();
  try {
    const { products } = await getProducts(state, currentRequest.signal);
    state.products = products;
    render();
  } catch (error) {
    if (error.name !== 'AbortError') showError(error.message);
  }
}

async function loadCategories() {
  const categories = await getCategories();
  const options = categories.map(
    (slug) => `<option value="${escapeHtml(slug)}">${escapeHtml(formatCategory(slug))}</option>`,
  );
  filters.category.insertAdjacentHTML('beforeend', options.join(''));
}

/* ---------- Filters ---------- */

function applyFilters() {
  state.search = filters.search.value.trim();
  state.category = filters.category.value;
  state.sort = filters.sort.value;
  state.page = 1;
  loadProducts();
}

function clearFilters() {
  filters.reset();
  applyFilters();
}

function setLayout(layout) {
  list.dataset.layout = layout;
  localStorage.setItem('layout', layout);
  for (const button of layoutButtons.children) {
    button.setAttribute('aria-pressed', String(button.value === layout));
  }
}

/* ---------- Drawing ---------- */

// First load: grey boxes. Later: keep the old products but dim them, so the page does not jump.
function showLoading() {
  const isFirstLoad = state.products.length === 0;
  if (isFirstLoad) {
    message.replaceChildren();
    rows.innerHTML = skeletonRow.repeat(PAGE_SIZE);
    cards.innerHTML = skeletonCard.repeat(PAGE_SIZE);
    list.hidden = false;
  }
  list.classList.toggle('is-refreshing', !isFirstLoad);
}

function render() {
  const isEmpty = state.products.length === 0;
  list.hidden = isEmpty;
  list.classList.remove('is-refreshing');
  message.replaceChildren();
  if (isEmpty) return showEmpty();

  rows.innerHTML = state.products.map(productRow).join('');
  cards.innerHTML = state.products.map(productCard).join('');
}

function showEmpty() {
  showMessage(message, {
    iconName: 'empty',
    title: 'No products found',
    text: 'Try another word or clear the filters.',
    buttonText: 'Clear filters',
    onClick: clearFilters,
  });
}

function showError(text) {
  state.products = [];
  list.hidden = true;
  showMessage(message, {
    iconName: 'alert',
    title: 'Could not load the products',
    text,
    buttonText: 'Try again',
    onClick: loadProducts,
  });
}
