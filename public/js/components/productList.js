import { formatCategory, formatPrice, getStockLevel } from '../utils/format.js';
import { escapeHtml, icon } from '../utils/html.js';
import { can } from '../utils/permissions.js';

// One product as a table row (tablet and desktop).
export function productRow(product) {
  const category = escapeHtml(formatCategory(product.category));

  // Below 1280px there is no room for a category column, so it moves under the title.
  return `
    <tr data-id="${product.id}">
      <td class="w-full max-w-0">
        <div class="flex items-center gap-3">
          ${productImage(product, 'size-12 rounded-xl p-1')}
          <div class="min-w-0">
            <p class="truncate font-medium">${escapeHtml(product.title)}</p>
            <p class="text-muted truncate text-xs">
              <span class="xl:hidden">${category} · </span>${escapeHtml(product.brand || 'No brand')}
            </p>
          </div>
        </div>
      </td>
      <td class="text-muted hidden whitespace-nowrap xl:table-cell">${category}</td>
      <td class="text-right font-medium tabular-nums">${formatPrice(product.price)}</td>
      <td>${stockBadge(product.stock)}</td>
      <td class="hidden xl:table-cell">${rating(product.rating)}</td>
      ${can('product:edit') ? `<td><div class="flex justify-end">${actionButtons(product)}</div></td>` : ''}
    </tr>`;
}

// The same product as a card (phones, and the grid layout).
export function productCard(product) {
  return `
    <li data-id="${product.id}">
      <article class="product-card card">
        ${productImage(product, 'aspect-4/3 w-full rounded-xl p-4')}
        <div class="flex grow flex-col p-2 pt-3">
          <p class="text-muted truncate text-xs">${escapeHtml(formatCategory(product.category))}</p>
          <h2 class="mt-0.5 line-clamp-2 font-medium">${escapeHtml(product.title)}</h2>
          <div class="mt-auto flex items-center justify-between gap-2 pt-2">
            <p class="text-base font-semibold">${formatPrice(product.price)}</p>
            ${rating(product.rating)}
          </div>
          <div class="mt-3">${stockBadge(product.stock)}</div>
          <div class="card-actions">${actionButtons(product)}</div>
        </div>
      </article>
    </li>`;
}

// One click listener in views/products.js handles these, using data-action.
function actionButtons(product) {
  const title = escapeHtml(product.title);
  const editButton = `
    <button type="button" class="icon-btn" data-action="edit" aria-label="Edit ${title}" title="Edit">
      ${icon('edit')}
    </button>`;
  const deleteButton = `
    <button type="button" class="icon-btn icon-btn-danger" data-action="delete" aria-label="Delete ${title}" title="Delete">
      ${icon('trash')}
    </button>`;

  return (can('product:edit') ? editButton : '') + (can('product:delete') ? deleteButton : '');
}

// The title is always next to the picture, so the picture needs no alt text.
function productImage(product, className) {
  if (!product.thumbnail) {
    return `<span class="product-image grid place-items-center ${className}">${icon('box')}</span>`;
  }
  return `<span class="product-image ${className}"><img src="${escapeHtml(product.thumbnail)}" alt="" loading="lazy" /></span>`;
}

function stockBadge(stock) {
  const level = getStockLevel(stock);
  const text = { good: `${stock} in stock`, warn: `${stock} left`, bad: 'Sold out' };
  return `<span class="badge badge-${level}">${text[level]}</span>`;
}

function rating(value) {
  if (!value) return '<span class="text-muted text-xs whitespace-nowrap">Not rated</span>';
  return `<span class="inline-flex items-center gap-1 tabular-nums">${icon('star', 'icon-star')}${value.toFixed(1)}</span>`;
}

// Grey boxes in the shape of the real content, shown on the first load.
export const skeletonRow = `
  <tr>
    <td class="w-full max-w-0">
      <div class="flex items-center gap-3">
        <div class="skeleton size-12"></div>
        <div class="skeleton h-4 w-2/5"></div>
      </div>
    </td>
    <td colspan="5"><div class="skeleton h-4 w-72"></div></td>
  </tr>`;

export const skeletonCard = `
  <li class="card p-2">
    <div class="skeleton aspect-4/3"></div>
    <div class="skeleton mt-4 h-4 w-3/4"></div>
    <div class="skeleton mt-3 mb-2 h-4 w-1/3"></div>
  </li>`;
