import { formatShortPrice, getStockLevel } from '../utils/format.js';

const section = document.querySelector('#stats');

// The four boxes on top of the products page, counted from all products.
export function renderStats(products) {
  const categories = new Set(products.map((product) => product.category));
  const totalValue = sum(products.map((product) => product.price * product.stock));
  const ratings = products.map((product) => product.rating).filter(Boolean); // new products have none

  show('products', products.length);
  show('categories', categories.size);
  show('value', formatShortPrice(totalValue));
  show('rating', (sum(ratings) / ratings.length).toFixed(1));
  renderStockBar(products);
  section.hidden = false;
}

// The boxes are extra. If their data fails to load we hide them and the list still works.
export function hideStats() {
  section.hidden = true;
}

function renderStockBar(products) {
  const counts = { good: 0, warn: 0, bad: 0 };
  products.forEach((product) => counts[getStockLevel(product.stock)]++);

  for (const [level, count] of Object.entries(counts)) {
    show(`stock-${level}`, count);

    // flex-grow makes each part as wide as its share of all products.
    const part = section.querySelector(`[data-part="${level}"]`);
    part.style.flexGrow = count;
    part.hidden = count === 0;
  }
}

function show(name, value) {
  section.querySelector(`[data-stat="${name}"]`).textContent = value;
}

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);
