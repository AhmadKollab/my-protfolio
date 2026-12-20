import { signal } from '@angular/core';

const lite = signal(false);

/**
 * True on machines that draw the page without a graphics card, or with one that is too slow.
 * Blurs and layout animations are then computed by the processor, so the page goes without them.
 */
export const isLite = lite.asReadonly();

/** Turns lite mode on until the next page load. The `lite:` classes in the templates follow it. */
export function enableLite(): void {
  document.documentElement.classList.add('lite');
  lite.set(true);
}
