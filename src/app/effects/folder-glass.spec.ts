import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlassPool, type GlassClient } from './folder-glass';
import type { Renderer } from './folder.engine';

const client = () => ({ attach: vi.fn(), detach: vi.fn(), glassSize: () => [300, 200] as [number, number] }) satisfies GlassClient;

describe('GlassPool', () => {
  const dispose = vi.fn();
  const reserve = vi.fn();
  let canvases: HTMLCanvasElement[];
  let pool: GlassPool;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('requestIdleCallback', undefined);
    dispose.mockClear();
    canvases = [];
    const create = (canvas: HTMLCanvasElement) => {
      canvases.push(canvas);
      return { dispose, reserve } as unknown as Renderer;
    };
    pool = new GlassPool(create, () => true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('gives one shared context to the folder that asked last', () => {
    const [a, b] = [client(), client()];
    [a, b].forEach((folder) => pool.join(folder));
    vi.advanceTimersByTime(3000);
    pool.request(a);
    pool.request(b);
    expect(canvases).toHaveLength(1);
    expect(reserve).toHaveBeenCalledWith(300, 200);
    expect(a.detach).toHaveBeenCalledOnce();
    expect(b.attach).toHaveBeenCalledOnce();
    pool.release(b);
    expect(a.attach).toHaveBeenCalledTimes(2);
  });

  it('creates nothing until the page has settled, and gives the context back at the end', () => {
    const a = client();
    pool.join(a);
    pool.request(a);
    expect(canvases).toHaveLength(0);
    vi.advanceTimersByTime(3000);
    expect(a.attach).toHaveBeenCalledOnce();
    pool.leave(a);
    expect(dispose).toHaveBeenCalledOnce();
  });

  it('falls back when the context is lost and recovers when it returns', () => {
    const a = client();
    pool.join(a);
    pool.request(a);
    vi.advanceTimersByTime(3000);
    const lost = new Event('webglcontextlost', { cancelable: true });
    canvases[0].dispatchEvent(lost);
    expect(lost.defaultPrevented).toBe(true);
    expect(a.detach).toHaveBeenCalledOnce();
    canvases[0].dispatchEvent(new Event('webglcontextrestored'));
    expect(a.attach).toHaveBeenCalledTimes(2);
  });
});
