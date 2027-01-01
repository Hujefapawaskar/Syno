import { showMessage } from '../components/message.js';
import { productCard, productRow, skeletonCard, skeletonRow } from '../components/productList.js';
import { PAGE_SIZE } from '../config.js';
import { getProducts } from '../services/products.js';

const list = document.querySelector('#product-list');
const rows = document.querySelector('#product-rows');
const cards = document.querySelector('#product-cards');
const message = document.querySelector('#product-message');

// Everything this screen needs to draw itself.
const state = {
  page: 1,
  products: [],
};

let isOpened = false;

// Runs every time the Products screen opens, but loads the data only once.
export function openProducts() {
  if (isOpened) return;
  isOpened = true;
  loadProducts();
}

async function loadProducts() {
  showLoading();
  try {
    const { products } = await getProducts(state);
    state.products = products;
    render();
  } catch (error) {
    showError(error.message);
  }
}

function showLoading() {
  message.replaceChildren();
  list.hidden = false;
  rows.innerHTML = skeletonRow.repeat(PAGE_SIZE);
  cards.innerHTML = skeletonCard.repeat(PAGE_SIZE);
}

function render() {
  rows.innerHTML = state.products.map(productRow).join('');
  cards.innerHTML = state.products.map(productCard).join('');
}

function showError(text) {
  list.hidden = true;
  showMessage(message, {
    iconName: 'alert',
    title: 'Could not load the products',
    text,
    buttonText: 'Try again',
    onClick: loadProducts,
  });
}
