/*
 * Helpers for the <dialog> element. The browser already keeps the focus inside,
 * blocks the page behind it and gives the focus back when it closes.
 */
export function openModal(dialog) {
  dialog.showModal();
}

export function closeModal(dialog) {
  dialog.close();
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
