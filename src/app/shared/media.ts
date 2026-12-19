import { DestroyRef, Signal, inject, signal } from '@angular/core';

/** A signal that follows a window-size predicate and only changes when its result does. */
export function viewport(test: () => boolean): Signal<boolean> {
  const state = signal(test());
  const update = () => state.set(test());
  window.addEventListener('resize', update);
  inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', update));
  return state.asReadonly();
}
