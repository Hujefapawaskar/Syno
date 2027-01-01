/*
 * DummyJSON answers add, edit and delete as if they worked, but it saves nothing.
 * So we remember its answers here and put them on top of every list we load.
 * The screen then stays correct while you search, filter and change pages.
 * Refreshing the browser clears this and shows the original data again.
 */
let added = []; // new products, newest first
const edited = new Map(); // id -> changed product
const deleted = new Map(); // id -> deleted product

// Products we added exist only here. The server would answer 404 for them.
export const isAddedHere = (id) => added.some((product) => product.id === id);

export function rememberAdded(product) {
  added.unshift(product);
}

export function rememberEdited(product) {
  if (isAddedHere(product.id)) {
    added = added.map((item) => (item.id === product.id ? product : item));
  } else {
    edited.set(product.id, product);
  }
}

export function rememberDeleted(product) {
  if (isAddedHere(product.id)) {
    added = added.filter((item) => item.id !== product.id);
  } else {
    deleted.set(product.id, product);
  }
}

// New products are shown at the top of page 1, when they match the filters.
export function applyLocalChanges({ products, total }, filters) {
  const newProducts = added.filter((product) => matchesFilters(product, filters));
  const deletedHere = [...deleted.values()].filter((product) => matchesFilters(product, filters));
  const fromServer = products
    .filter((product) => !deleted.has(product.id))
    .map((product) => edited.get(product.id) ?? product);

  return {
    products: filters.page === 1 ? [...newProducts, ...fromServer] : fromServer,
    total: total + newProducts.length - deletedHere.length,
  };
}

// Same rule as the API: the search looks at the title and the description.
function matchesFilters({ title, description, category }, filters) {
  const text = `${title} ${description}`.toLowerCase();
  const isInCategory = !filters.category || filters.category === category;
  return isInCategory && text.includes(filters.search.toLowerCase());
}
