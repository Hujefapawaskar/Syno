// All GSAP code of the app is in this file. Hover effects are plain CSS.

// The <script src="js/vendor/gsap.min.js"> in the HTML creates window.gsap.
const { gsap } = window;

gsap.config({ nullTargetWarn: false }); // an empty list is fine, no warning needed

// People who switch off animations in their system settings get none.
const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Items move up and fade in, one after another. Used for rows, cards and screens.
export function slideIn(items) {
  if (noMotion) return;
  gsap.from(items, {
    y: 16,
    opacity: 0,
    duration: 0.45,
    ease: 'power2.out',
    stagger: 0.035, // time between two items
    clearProps: 'transform,opacity', // leave no inline styles behind
  });
}

// The opposite. Wait for it, then remove the item: await slideOut(row);
export async function slideOut(items) {
  if (noMotion) return;
  await gsap.to(items, {
    y: 12,
    opacity: 0,
    duration: 0.2,
    ease: 'power2.in',
    clearProps: 'transform,opacity',
  });
}

// Dialogs and toasts come in with a little bounce.
export function popIn(element) {
  if (noMotion) return;
  gsap.from(element, {
    y: 32,
    scale: 0.96,
    opacity: 0,
    duration: 0.4,
    ease: 'back.out(1.4)',
    clearProps: 'transform,opacity',
  });
}

// "No": a quick shake when the login fails.
export function shake(element) {
  if (noMotion) return;
  gsap.fromTo(element, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.25)', clearProps: 'transform' });
}

// Counts from the number that is shown now to the new one.
export function countTo(element, value, format) {
  const counter = { value: Number(element.dataset.value ?? 0) };
  element.dataset.value = value;
  if (noMotion) {
    element.textContent = format(value);
    return;
  }

  gsap.to(counter, {
    value,
    duration: 1,
    ease: 'power2.out',
    onUpdate: () => (element.textContent = format(counter.value)),
  });
}

// The stock bar grows from left to right.
export function growBar(bar) {
  if (noMotion) return;
  gsap.from(bar, { scaleX: 0, transformOrigin: 'left', duration: 1, ease: 'power3.out', clearProps: 'transform' });
}

// Login page: the product columns move forever, every second one the other way.
export function moveProductWall() {
  if (noMotion) return;

  document.querySelectorAll('.wall-column').forEach((column, index) => {
    // With a second copy of the pictures, moving by half the height ends
    // exactly where it started, so you never see the loop restart.
    const copies = [...column.children].map((image) => image.cloneNode());
    column.append(...copies);

    const [from, to] = index % 2 === 0 ? [0, -50] : [-50, 0];
    gsap.fromTo(column, { yPercent: from }, { yPercent: to, duration: 45, ease: 'none', repeat: -1 });
  });
}

// 404 page: the paper comes out in small steps, like a real receipt printer,
// and swings a little at the end.
export function printReceipt(receipt) {
  if (noMotion) return;

  gsap.killTweensOf(receipt); // "Print again" during a print: start from the beginning
  gsap
    .timeline()
    .fromTo(receipt, { yPercent: -101, rotation: 0 }, { yPercent: 0, duration: 2.2, ease: 'steps(18)' })
    .to(receipt, { rotation: -3, duration: 0.15 })
    .to(receipt, { rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.3)' });
}
