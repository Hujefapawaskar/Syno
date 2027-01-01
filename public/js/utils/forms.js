// Helpers shared by the login form and the product form.

/**
 * Checks every field that has a data-error attribute.
 * The rules are plain HTML (required, min, minlength, pattern), so a new rule
 * needs no JavaScript. Returns true when the whole form is valid.
 */
export function validateForm(form) {
  const fields = [...form.querySelectorAll('[data-error]')];
  fields.forEach(showFieldError);

  const firstWrongField = fields.find((field) => !field.validity.valid);
  firstWrongField?.focus();
  return !firstWrongField;
}

function showFieldError(field) {
  const isValid = field.validity.valid;
  field.setAttribute('aria-invalid', String(!isValid));
  document.getElementById(`${field.id}-error`).textContent = isValid ? '' : field.dataset.error;
}

// Once a field shows an error, check it again on every key press.
export function recheckWhileTyping(form) {
  form.addEventListener('input', ({ target }) => {
    if (target.getAttribute('aria-invalid') === 'true') showFieldError(target);
  });
}

// Disables a button and shows its spinner while we wait for the API.
export function setLoading(button, isLoading) {
  button.disabled = isLoading;
  button.classList.toggle('is-loading', isLoading);
}
