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

export function clearErrors(form) {
  form.querySelectorAll('[data-error]').forEach((field) => {
    field.removeAttribute('aria-invalid');
    document.getElementById(`${field.id}-error`).textContent = '';
  });
}

// The field names in the HTML are the same as the names in the API,
// so a new input with a name is filled and saved without extra code.
export function fillForm(form, data) {
  for (const field of form.elements) {
    if (field.name) field.value = data[field.name] ?? '';
  }
}

export function readForm(form) {
  const values = {};
  for (const field of form.elements) {
    if (field.name) values[field.name] = field.type === 'number' ? field.valueAsNumber : field.value.trim();
  }
  return values;
}

// Disables a button and shows its spinner while we wait for the API.
export function setLoading(button, isLoading) {
  button.disabled = isLoading;
  button.classList.toggle('is-loading', isLoading);
}
