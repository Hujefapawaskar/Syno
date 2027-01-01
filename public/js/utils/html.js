// Small helpers for building HTML strings.

const specialCharacters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Use this for every text that comes from the API or from a form.
// A product called "<script>" is then shown as text and never runs as code.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => specialCharacters[character]);
}

// The names are the ids inside assets/icons.svg.
export function icon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true"><use href="assets/icons.svg#${name}"></use></svg>`;
}
