import { PAGE_SIZE } from '../config.js';
import { apiRequest } from './api.js';

// Ask only for the fields we show. The full product is about five times bigger.
const FIELDS = 'title,description,category,brand,price,stock,rating,thumbnail';

export const getCategories = () => apiRequest('/products/category-list');

/**
 * One page of products: { products, total, pageCount }.
 * @param filters { page, search, category, sort }  sort looks like "price-asc"
 * @param signal  lets the caller cancel this request
 */
export async function getProducts(filters, signal) {
  const { products, total } = await fetchPage(filters, signal);
  return { products, total, pageCount: Math.ceil(total / PAGE_SIZE) };
}

async function fetchPage({ page, search, category, sort }, signal) {
  const skip = (page - 1) * PAGE_SIZE;
  const query = new URLSearchParams({ limit: PAGE_SIZE, skip, select: FIELDS });

  if (search) query.set('q', search);
  if (sort) {
    const [sortBy, order] = sort.split('-');
    query.set('sortBy', sortBy);
    query.set('order', order);
  }

  // DummyJSON cannot search inside one category. When both are used we load all
  // search results (limit 0), then pick the category and the page ourselves.
  if (search && category) {
    query.set('limit', 0);
    query.set('skip', 0);
    const data = await apiRequest(`/products/search?${query}`, { signal });
    const matches = data.products.filter((product) => product.category === category);
    return { products: matches.slice(skip, skip + PAGE_SIZE), total: matches.length };
  }

  return apiRequest(`${getPath(search, category)}?${query}`, { signal });
}

function getPath(search, category) {
  if (search) return '/products/search';
  if (category) return `/products/category/${category}`;
  return '/products';
}
