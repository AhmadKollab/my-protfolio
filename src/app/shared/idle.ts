/** Runs `task` when the browser is idle, `after` milliseconds from now at the earliest. Returns a cancel function. */
export function whenIdle(task: () => void, after = 0): () => void {
  let idle = 0;
  const timer = setTimeout(() => {
    // Older Safari versions have no requestIdleCallback.
    if (typeof requestIdleCallback === 'undefined') task();
    else idle = requestIdleCallback(task, { timeout: 2000 });
  }, after);
  return () => {
    clearTimeout(timer);
    if (idle) cancelIdleCallback(idle);
  };
}
