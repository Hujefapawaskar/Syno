import { popIn, slideOut } from '../utils/animations.js';
import { icon } from '../utils/html.js';

const box = document.querySelector('#toasts');

// A short message in the corner that leaves by itself. type is "good" or "bad".
export function showToast(text, type = 'good') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="toast-icon toast-${type}">${icon(type === 'good' ? 'check' : 'alert')}</span>
    <p></p>`;
  toast.querySelector('p').textContent = text; // textContent is safe for any text
  box.append(toast);
  popIn(toast);

  setTimeout(async () => {
    await slideOut(toast);
    toast.remove();
  }, 3500);
}
