import { PAGE_SIZE } from '../config.js';
import { apiRequest } from './api.js';

// Ask only for the fields we show. The full product is about five times bigger.
const FIELDS = 'title,description,category,brand,price,stock,rating,thumbnail';

export async function getProducts({ page }) {
  const query = new URLSearchParams({
    limit: PAGE_SIZE,
    skip: (page - 1) * PAGE_SIZE,
    select: FIELDS,
  });
  return apiRequest(`/products?${query}`);
}
