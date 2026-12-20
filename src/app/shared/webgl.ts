/** Refuses software rendering, which would freeze the page. Effects show their still picture instead. */
export const HARDWARE_ONLY = { failIfMajorPerformanceCaveat: true } as const;

export interface ContextHooks {
  onLost(): void;
  onRestored(): void;
}

/** Reports when the browser takes a WebGL context away and when it gives it back. */
export function watchContext(canvas: HTMLCanvasElement, { onLost, onRestored }: ContextHooks): () => void {
  const lost = (event: Event) => {
    // Without this the browser never restores the context.
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  return () => {
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
  };
}
