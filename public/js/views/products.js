import { openConfirm } from '../components/confirmDialog.js';
import { showMessage } from '../components/message.js';
import { renderPagination } from '../components/pagination.js';
import { openProductForm } from '../components/productForm.js';
import { productCard, productRow, skeletonCard, skeletonRow } from '../components/productList.js';
import { hideStats, renderStats } from '../components/stats.js';
import { showToast } from '../components/toast.js';
import { PAGE_SIZE, SEARCH_DELAY } from '../config.js';
import {
  addProduct,
  deleteProduct,
  getAllProducts,
  getCategories,
  getProducts,
  updateProduct,
} from '../services/products.js';
import { slideIn, slideOut } from '../utils/animations.js';
import { debounce } from '../utils/debounce.js';
import { formatCategory } from '../utils/format.js';
import { escapeHtml } from '../utils/html.js';

const filters = document.querySelector('#product-filters');
const layoutButtons = document.querySelector('#layout-buttons');
const list = document.querySelector('#product-list');
const rows = document.querySelector('#product-rows');
const cards = document.querySelector('#product-cards');
const count = document.querySelector('#product-count');
const pages = document.querySelector('#product-pages');
const message = document.querySelector('#product-message');

// Everything this screen needs to draw itself.
const state = {
  page: 1,
  search: '',
  category: '',
  sort: '',
  products: [],
  total: 0,
  pageCount: 1,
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

  list.addEventListener('click', handleProductClick);
  // The "user" role has no add button, so it may be missing.
  document.querySelector('#add-product')?.addEventListener('click', openAddForm);

  setLayout(localStorage.getItem('layout') ?? 'table');
  loadEverything();
}

/* ---------- Loading ---------- */

function loadEverything() {
  loadCategories();
  updateStats();
  loadProducts();
}

async function loadProducts() {
  currentRequest?.abort(); // a slow old answer must not replace a newer one
  currentRequest = new AbortController();

  showLoading();
  try {
    Object.assign(state, await getProducts(state, currentRequest.signal)); // products, total, pageCount
    render();
    slideIn(rows.children);
    slideIn(cards.children);
  } catch (error) {
    if (error.name !== 'AbortError') showError(error.message);
  }
}

async function updateStats() {
  try {
    renderStats(await getAllProducts());
  } catch {
    hideStats();
  }
}

async function loadCategories() {
  const isLoaded = filters.category.options.length > 1;
  if (isLoaded) return;

  let categories;
  try {
    categories = await getCategories();
  } catch {
    return showToast('Could not load the categories', 'bad');
  }

  const options = categories.map(
    (slug) => `<option value="${escapeHtml(slug)}">${escapeHtml(formatCategory(slug))}</option>`,
  );
  // The filter and the product form both have a category list.
  document.querySelectorAll('select[name="category"]').forEach((select) => {
    select.insertAdjacentHTML('beforeend', options.join(''));
  });
}

/* ---------- Filters and pages ---------- */

function applyFilters() {
  state.search = filters.search.value.trim();
  state.category = filters.category.value;
  state.sort = filters.sort.value;
  state.page = 1;
  return loadProducts();
}

function clearFilters() {
  filters.reset();
  return applyFilters();
}

function goToPage(page) {
  state.page = page;
  loadProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setLayout(layout) {
  list.dataset.layout = layout;
  localStorage.setItem('layout', layout);
  for (const button of layoutButtons.children) {
    button.setAttribute('aria-pressed', String(button.value === layout));
  }
}

/* ---------- Add, edit and delete ---------- */

// One listener for all rows and cards (event delegation), so it also works
// for products that are drawn later.
function handleProductClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const id = Number(button.closest('[data-id]').dataset.id);
  const product = state.products.find((item) => item.id === id);
  if (button.dataset.action === 'edit') openEditForm(product);
  if (button.dataset.action === 'delete') askToDelete(product);
}

function openAddForm() {
  openProductForm({
    onSave: async (values) => {
      const product = await addProduct(values);
      updateStats();
      showToast(`${product.title} was added`);
      // New products are at the top of page 1, so go there to show it.
      clearFilters().then(() => highlight(product.id));
    },
  });
}

function openEditForm(product) {
  openProductForm({
    product,
    onSave: async (values) => {
      const updated = await updateProduct(product, values);
      state.products = state.products.map((item) => (item.id === updated.id ? updated : item));
      render();
      updateStats();
      highlight(updated.id);
      showToast(`${updated.title} was saved`);
    },
  });
}

function askToDelete(product) {
  openConfirm({
    title: 'Delete this product?',
    text: `“${product.title}” will be removed from the store. You cannot undo this.`,
    buttonText: 'Delete',
    onConfirm: async () => {
      await deleteProduct(product);
      updateStats();
      showToast(`${product.title} was deleted`);
      removeFromList(product.id);
    },
  });
}

async function removeFromList(id) {
  await slideOut(findItems(id));
  state.products = state.products.filter((item) => item.id !== id);
  state.total -= 1;

  const isPageEmpty = state.products.length === 0 && state.page > 1;
  if (isPageEmpty) goToPage(state.page - 1);
  else render();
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

  rows.innerHTML = state.products.map(productRow).join('');
  cards.innerHTML = state.products.map(productCard).join('');
  count.textContent = isEmpty ? '' : `${state.total} ${state.total === 1 ? 'product' : 'products'}`;
  renderPagination(pages, { page: state.page, pageCount: state.pageCount, onChange: goToPage });

  if (isEmpty) showEmpty();
}

// A short green flash, so you see which product changed.
function highlight(id) {
  findItems(id).forEach((item) => item.classList.add('flash'));
}

// Every product is drawn twice, as a table row and as a card. CSS shows one of them.
function findItems(id) {
  return list.querySelectorAll(`[data-id="${id}"]`);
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
  count.textContent = '';
  pages.hidden = true;
  showMessage(message, {
    iconName: 'alert',
    title: 'Could not load the products',
    text,
    buttonText: 'Try again',
    onClick: loadEverything,
  });
}
