const root = document.documentElement;
const buttons = document.querySelectorAll('[data-theme-toggle]');

// Dark mode is one class on <html>. The colours change in styles/input.css.
export function setupThemeToggle() {
  markButtons();
  buttons.forEach((button) => button.addEventListener('click', () => switchTheme(button)));
}

function switchTheme(button) {
  const applyTheme = () => {
    const isDark = root.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    markButtons();
  };

  // Older browsers switch without the animation.
  if (!document.startViewTransition) return applyTheme();

  // The browser takes a picture of the old and the new theme. CSS shows the
  // new one as a circle that grows from the button (see "theme-circle").
  const { left, top, width, height } = button.getBoundingClientRect();
  root.style.setProperty('--circle-x', `${left + width / 2}px`);
  root.style.setProperty('--circle-y', `${top + height / 2}px`);
  document.startViewTransition(applyTheme);
}

function markButtons() {
  const isDark = root.classList.contains('dark');
  buttons.forEach((button) => button.setAttribute('aria-pressed', String(isDark)));
}
