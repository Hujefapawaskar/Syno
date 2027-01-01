import { setLoading } from '../utils/forms.js';
import { closeModal, openModal, setupModal } from './modal.js';

const dialog = document.querySelector('#confirm-dialog');
const heading = document.querySelector('#confirm-title');
const message = document.querySelector('#confirm-text');
const errorBox = document.querySelector('#confirm-error');
const confirmButton = document.querySelector('#confirm-button');

setupModal(dialog);

/**
 * Asks a question before something that cannot be undone.
 * onConfirm() does the API call. If it fails, the dialog stays open and shows why.
 */
export function openConfirm({ title, text, buttonText, onConfirm }) {
  heading.textContent = title;
  message.textContent = text;
  confirmButton.textContent = buttonText;
  errorBox.hidden = true;

  // onclick (not addEventListener) replaces the action of the previous question.
  confirmButton.onclick = async () => {
    errorBox.hidden = true;
    setLoading(confirmButton, true);
    try {
      await onConfirm();
      closeModal(dialog);
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
    } finally {
      setLoading(confirmButton, false);
    }
  };

  openModal(dialog);
}
