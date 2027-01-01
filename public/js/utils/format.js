import { LOW_STOCK_LIMIT } from '../config.js';

// 1999.99 -> "$1,999.99"
const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatPrice = (value) => price.format(value);

// 17172492 -> "$17.2M"
const shortPrice = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
export const formatShortPrice = (value) => shortPrice.format(value);

// "mens-shirts" -> "Mens Shirts"
export const formatCategory = (slug) =>
  slug.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

// The three stock levels use the same names as the theme colours in input.css.
export function getStockLevel(stock) {
  if (stock === 0) return 'bad';
  if (stock < LOW_STOCK_LIMIT) return 'warn';
  return 'good';
}
