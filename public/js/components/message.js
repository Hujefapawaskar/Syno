import { escapeHtml, icon } from '../utils/html.js';

/**
 * Shows an empty state or an error state inside a container.
 *
 *   showMessage(box, { iconName: 'empty', title: 'No products', text: '...',
 *                      buttonText: 'Clear filters', onClick: clearFilters });
 */
export function showMessage(container, { iconName, title, text, buttonText, onClick }) {
  container.innerHTML = `
    <div class="message" role="alert">
      <span class="message-icon">${icon(iconName)}</span>
      <h2 class="text-base font-semibold">${escapeHtml(title)}</h2>
      <p class="text-muted mt-1">${escapeHtml(text)}</p>
      ${buttonText ? `<button type="button" class="btn btn-secondary mt-5">${escapeHtml(buttonText)}</button>` : ''}
    </div>`;

  container.querySelector('button')?.addEventListener('click', onClick);
}
