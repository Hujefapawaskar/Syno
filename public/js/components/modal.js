import { popIn, slideOut } from '../utils/animations.js';

/*
 * Helpers for the <dialog> element. The browser already keeps the focus inside,
 * blocks the page behind it and gives the focus back when it closes.
 */
export function openModal(dialog) {
  dialog.showModal();
  popIn(dialog);
}

export async function closeModal(dialog) {
  dialog.classList.add('is-closing'); // fades the dark background, see input.css
  await slideOut(dialog);
  dialog.close();
  dialog.classList.remove('is-closing');
}

// Call this once for every dialog.
export function setupModal(dialog) {
  const closeUnlessSaving = () => {
    const isSaving = dialog.querySelector('.is-loading');
    if (!isSaving) closeModal(dialog);
  };

  // "cancel" fires for the Escape key, and for clicks outside when closedby="any".
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeUnlessSaving();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closeUnlessSaving();
  });
}
