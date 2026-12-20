import { whenIdle } from '@/shared/idle';
import { watchContext } from '@/shared/webgl';
import { createGlass, type Renderer } from './folder.engine';

/** A folder that can show the shared glass. */
export interface GlassClient {
  attach(canvas: HTMLCanvasElement, renderer: Renderer): void;
  detach(): void;
  /** The largest picture this folder will ask for, in CSS pixels. */
  glassSize(): [width: number, height: number];
}

/** The shaders compile after the folders have arrived, never during the page switch. */
const SETUP_DELAY = 2100;

const hasGlass = () =>
  window.innerWidth >= 768 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * One WebGL context shared by all folders. It moves to the folder that asked last;
 * the others, and every folder on touch screens, keep their CSS look.
 */
export class GlassPool {
  private readonly members = new Set<GlassClient>();
  private readonly waiting = new Set<GlassClient>();
  private owner: GlassClient | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private renderer: Renderer | null = null;
  private unwatch: (() => void) | undefined;
  private cancelSetup: (() => void) | undefined;

  constructor(
    private readonly create: typeof createGlass = createGlass,
    private readonly isSupported: () => boolean = hasGlass,
  ) {}

  join(client: GlassClient): void {
    this.members.add(client);
    if (this.members.size === 1 && this.isSupported()) {
      this.cancelSetup = whenIdle(() => this.setup(), SETUP_DELAY);
    }
  }

  /** The context is given back when the last folder leaves. */
  leave(client: GlassClient): void {
    this.members.delete(client);
    this.release(client);
    if (this.members.size) return;
    this.cancelSetup?.();
    this.unwatch?.();
    this.renderer?.dispose();
    this.canvas = this.renderer = null;
  }

  request(client: GlassClient): void {
    this.waiting.delete(client);
    this.waiting.add(client);
    this.assign();
  }

  release(client: GlassClient): void {
    this.waiting.delete(client);
    this.assign();
  }

  private setup(): void {
    const canvas = document.createElement('canvas');
    canvas.className = 'folder-glass';
    canvas.setAttribute('aria-hidden', 'true');
    this.renderer = this.create(canvas);
    if (!this.renderer) return;
    this.canvas = canvas;
    const [client] = this.members;
    this.renderer.reserve(...client.glassSize());
    this.unwatch = watchContext(canvas, {
      onLost: () => {
        this.renderer = null;
        this.assign();
      },
      onRestored: () => {
        this.renderer = this.create(canvas);
        this.assign();
      },
    });
    this.assign();
  }

  private assign(): void {
    const next = this.renderer ? ([...this.waiting].at(-1) ?? null) : null;
    if (next === this.owner) return;
    this.owner?.detach();
    this.owner = next;
    if (next && this.canvas && this.renderer) next.attach(this.canvas, this.renderer);
  }
}

export const folderGlass = new GlassPool();
