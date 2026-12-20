import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { LanyardEngine, LanyardSettings } from './lanyard.engine';

@Component({
  selector: 'app-lanyard',
  template: `
    @if (isUnavailable()) {
      <a
        class="lanyard-still"
        [class.lanyard-still--wide]="!options().isMobile"
        [href]="options().githubUrl"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub profile"
      >
        <canvas #still width="1024" height="669"></canvas>
      </a>
    }
  `,
  host: { class: 'lanyard', style: 'position: relative' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanyardComponent {
  readonly options = input.required<LanyardSettings>();

  private readonly container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly still = viewChild<ElementRef<HTMLCanvasElement>>('still');
  private engine?: LanyardEngine;
  private isDestroyed = false;
  /** Without WebGL the front of the badge is shown as a flat picture. */
  protected readonly isUnavailable = signal(false);

  constructor() {
    afterNextRender(() => void this.start());
    effect(() => {
      const options = this.options();
      this.engine?.update(options);
    });
    effect(() => {
      const canvas = this.still()?.nativeElement;
      const { frontImage } = this.options();
      if (!canvas || !(frontImage instanceof HTMLCanvasElement)) return;
      canvas.getContext('2d')?.drawImage(frontImage, 0, 0, canvas.width, canvas.height);
    });
    inject(DestroyRef).onDestroy(() => {
      this.isDestroyed = true;
      this.engine?.dispose();
    });
  }

  /** three.js arrives with the engine, so pages without a badge never download it. */
  private async start(): Promise<void> {
    const { LanyardEngine } = await import('./lanyard.engine');
    if (this.isDestroyed) return;
    const engine = new LanyardEngine(this.container, untracked(this.options), {
      onLost: () => this.isUnavailable.set(true),
      onRestored: () => {
        engine.dispose();
        void this.start();
      },
    });
    this.engine = engine;
    this.isUnavailable.set(!engine.isSupported);
  }
}
