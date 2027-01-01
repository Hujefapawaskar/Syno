import { countTo, growBar } from '../utils/animations.js';
import { formatShortPrice, getStockLevel } from '../utils/format.js';

const section = document.querySelector('#stats');
const stockBar = section.querySelector('.stock-bar');

let isFirstTime = true;

// The four boxes on top of the products page, counted from all products.
export function renderStats(products) {
  const categories = new Set(products.map((product) => product.category));
  const totalValue = sum(products.map((product) => product.price * product.stock));
  const ratings = products.map((product) => product.rating).filter(Boolean); // new products have none

  show('products', products.length);
  show('categories', categories.size);
  show('value', totalValue, formatShortPrice);
  show('rating', sum(ratings) / ratings.length, (value) => value.toFixed(1));
  renderStockBar(products);
  section.hidden = false;

  if (isFirstTime) growBar(stockBar);
  isFirstTime = false;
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
    const part = stockBar.querySelector(`[data-part="${level}"]`);
    part.style.flexGrow = count;
    part.hidden = count === 0;
  }
}

function show(name, value, format = Math.round) {
  countTo(section.querySelector(`[data-stat="${name}"]`), value, format);
}

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);
