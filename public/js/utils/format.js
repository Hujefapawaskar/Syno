import { LOW_STOCK_LIMIT } from '../config.js';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// 1999.99 -> "$1,999.99"
export const formatPrice = (value) => dollars.format(value);

// 17172492 -> "$17.2M"
const shortDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
export const formatShortPrice = (value) => shortDollars.format(value);

// "mens-shirts" -> "Mens Shirts"
export const formatCategory = (slug) =>
  slug.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

// The three stock levels use the same names as the theme colours in input.css.
export function getStockLevel(stock) {
  if (stock === 0) return 'bad';
  if (stock < LOW_STOCK_LIMIT) return 'warn';
  return 'good';
}
