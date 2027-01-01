import { icon } from '../utils/html.js';

/**
 * Draws the page buttons inside a <nav>, for example: < 1 … 4 5 6 … 17 >
 * onChange(page) runs when one of them is clicked.
 */
export function renderPagination(nav, { page, pageCount, onChange }) {
  const hadFocus = nav.contains(document.activeElement);

  nav.hidden = pageCount <= 1;
  nav.innerHTML = `
    <button type="button" class="page-btn" value="${page - 1}" aria-label="Previous page" ${page === 1 ? 'disabled' : ''}>
      ${icon('chevron-left')}
    </button>
    ${getPageNumbers(page, pageCount).map((number) => pageButton(number, page)).join('')}
    <span class="text-muted px-2 tabular-nums sm:hidden">${page} of ${pageCount}</span>
    <button type="button" class="page-btn" value="${page + 1}" aria-label="Next page" ${page === pageCount ? 'disabled' : ''}>
      ${icon('chevron-right')}
    </button>`;

  nav.onclick = (event) => {
    const button = event.target.closest('button');
    if (button) onChange(Number(button.value));
  };

  // The clicked button was replaced, so give keyboard users their place back.
  if (hadFocus) nav.querySelector('[aria-current]')?.focus({ preventScroll: true });
}

function pageButton(number, currentPage) {
  if (number === null) return '<span class="text-muted hidden w-6 text-center sm:block">…</span>';

  const isCurrent = number === currentPage;
  return `
    <button type="button" class="page-btn hidden sm:grid" value="${number}" aria-label="Page ${number}"
      ${isCurrent ? 'aria-current="page"' : ''}>${number}</button>`;
}

// The first page, the last page and the ones next to the current page.
// null marks a gap that is drawn as "…".
function getPageNumbers(page, pageCount) {
  const numbers = [];
  for (let number = 1; number <= pageCount; number++) {
    const isEdge = number === 1 || number === pageCount;
    const isNearCurrent = Math.abs(number - page) <= 1;

    if (isEdge || isNearCurrent) numbers.push(number);
    else if (numbers.at(-1) !== null) numbers.push(null);
  }
  return numbers;
}
