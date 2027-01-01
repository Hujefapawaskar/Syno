// Returns a function that waits until you stop calling it.
// Every new call restarts the timer, so typing "phone" sends one request, not five.
export function debounce(callback, delay) {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(callback, delay);
  };
}
