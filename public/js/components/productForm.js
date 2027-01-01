import { clearErrors, fillForm, readForm, recheckWhileTyping, setLoading, validateForm } from '../utils/forms.js';
import { closeModal, openModal, setupModal } from './modal.js';

const dialog = document.querySelector('#product-dialog');
const heading = document.querySelector('#product-dialog-title');
const form = document.querySelector('#product-form');
const saveButton = document.querySelector('#product-save');
const errorBox = document.querySelector('#product-form-error');

let save = null;

setupModal(dialog);
recheckWhileTyping(form);

/**
 * Opens the form. Without a product it is the "add" form, with one it is the "edit" form.
 * onSave(values) does the API call. If it fails, the form stays open and shows why.
 */
export function openProductForm({ product, onSave }) {
  save = onSave;
  heading.textContent = product ? 'Edit product' : 'Add product';
  saveButton.textContent = product ? 'Save changes' : 'Add product';
  errorBox.hidden = true;
  clearErrors(form);
  fillForm(form, product ?? {});
  openModal(dialog);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  if (!validateForm(form)) return;

  setLoading(saveButton, true);
  try {
    await save(readForm(form));
    closeModal(dialog);
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.hidden = false;
  } finally {
    setLoading(saveButton, false);
  }
});
