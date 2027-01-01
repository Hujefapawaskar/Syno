// A normal script in <head>, not a module, so it runs before the page is painted.
// That way dark mode never flashes white first.
{
  const savedTheme = localStorage.getItem('theme'); // "dark", "light" or nothing yet
  const systemIsDark = matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = savedTheme ? savedTheme === 'dark' : systemIsDark;
  document.documentElement.classList.toggle('dark', isDark);
}
