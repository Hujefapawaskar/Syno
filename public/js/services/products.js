import { PAGE_SIZE } from '../config.js';
import { apiRequest } from './api.js';
import {
  applyLocalChanges,
  isAddedHere,
  rememberAdded,
  rememberDeleted,
  rememberEdited,
} from './localChanges.js';

// Ask only for the fields we show. The full product is about five times bigger.
const FIELDS = 'title,description,category,brand,price,stock,rating,thumbnail';

export const getCategories = () => apiRequest('/products/category-list');

// A light version of all products, only for the numbers on top of the page.
// It is loaded once. After that only our own changes are added to it.
let allProducts = null;

export async function getAllProducts() {
  allProducts ??= await apiRequest('/products?limit=0&select=category,price,stock,rating');
  return applyLocalChanges(allProducts, { page: 1, search: '', category: '' }).products;
}

/**
 * One page of products: { products, total, pageCount }.
 * @param filters { page, search, category, sort }  sort looks like "price-asc"
 * @param signal  lets the caller cancel this request
 */
export async function getProducts(filters, signal) {
  const answer = await fetchPage(filters, signal);
  return {
    ...applyLocalChanges(answer, filters),
    pageCount: Math.ceil(answer.total / PAGE_SIZE),
  };
}

export async function addProduct(values) {
  const answer = await apiRequest('/products/add', { method: 'POST', body: values });
  // DummyJSON gives every new product the id 195, so we need our own unique id.
  const product = { ...answer, id: Date.now() };
  rememberAdded(product);
  return product;
}

export async function updateProduct(product, values) {
  const answer = isAddedHere(product.id)
    ? values
    : await apiRequest(`/products/${product.id}`, { method: 'PUT', body: values });
  const updated = { ...product, ...answer };
  rememberEdited(updated);
  return updated;
}

export async function deleteProduct(product) {
  if (!isAddedHere(product.id)) {
    await apiRequest(`/products/${product.id}`, { method: 'DELETE' });
  }
  rememberDeleted(product);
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
