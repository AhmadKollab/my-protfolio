import { computed, effect, signal } from '@angular/core';

const openCount = signal(0);

/** True while a full-screen window covers the page. */
export const isCovered = computed(() => openCount() > 0);

/** True while a project card is open or on its way back. */
export const isCardOpen = signal(false);

/** Counts a full-screen window as open while `isOpen` is true. Call it from a constructor. */
export function trackOverlay(isOpen: () => boolean): void {
  effect((onCleanup) => {
    if (!isOpen()) return;
    openCount.update((count) => count + 1);
    onCleanup(() => openCount.update((count) => count - 1));
  });
}
