import { enableLite } from './lite';

interface Contexts {
  webgl: WebGLRenderingContext;
  webgl2: WebGL2RenderingContext;
}

/**
 * A WebGL context that runs on the graphics card, or null. Software rendering would freeze the page,
 * so effects show their still picture instead, and the rest of the page switches to lite mode.
 */
export function createContext<K extends keyof Contexts>(
  canvas: HTMLCanvasElement,
  type: K,
  attributes: WebGLContextAttributes,
): Contexts[K] | null {
  const context = canvas.getContext(type, { ...attributes, failIfMajorPerformanceCaveat: true });
  if (!context) enableLite();
  return context as Contexts[K] | null;
}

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
