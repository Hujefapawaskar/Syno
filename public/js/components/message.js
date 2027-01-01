import { escapeHtml, icon } from '../utils/html.js';

/**
 * Shows an empty state or an error state inside a container.
 *
 *   showMessage(box, { iconName: 'empty', title: 'No products', text: '...',
 *                      buttonText: 'Clear filters', onClick: clearFilters });
 *
 * Use heading: 'h1' when the message is the only thing on the page.
 */
export function showMessage(container, { iconName, title, text, buttonText, onClick, heading = 'h2' }) {
  container.innerHTML = `
    <div class="message" role="alert">
      <span class="message-icon">${icon(iconName)}</span>
      <${heading} class="text-base font-semibold">${escapeHtml(title)}</${heading}>
      <p class="text-muted mt-1">${escapeHtml(text)}</p>
      ${buttonText ? `<button type="button" class="btn btn-secondary mt-5">${escapeHtml(buttonText)}</button>` : ''}
    </div>`;

  container.querySelector('button')?.addEventListener('click', onClick);
}
