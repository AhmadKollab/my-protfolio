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
} from '@angular/core';
import { whenIdle } from '@/shared/idle';
import { DitherVeilEngine, type DitherVeilSettings } from './dither-veil.engine';

/** The picture has slid into place by then, so the shaders do not compile during the animation. */
const SETUP_DELAY = 2400;

@Component({
  selector: 'app-dither-veil',
  template: `
    @if (!isLive()) {
      <img
        class="dither-veil-still"
        [class.dither-veil-still--gray]="isUnavailable()"
        [src]="src()"
        [style.object-position]="options().align === 'bottom' ? 'bottom' : 'center'"
        alt=""
        draggable="false"
      />
    }
  `,
  host: { class: 'dither-veil' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DitherVeilComponent {
  readonly src = input.required<string>();
  readonly options = input<Partial<DitherVeilSettings>>({});
  /** Replays the colour entrance whenever the value changes. */
  readonly triggerEntrance = input<number>();

  private readonly container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private engine?: DitherVeilEngine;
  protected readonly isLive = signal(false);
  protected readonly isUnavailable = signal(false);

  constructor() {
    let cancel: (() => void) | undefined;
    afterNextRender(() => (cancel = whenIdle(() => this.start(), SETUP_DELAY)));
    effect(() => {
      const options = this.options();
      this.engine?.update(options);
    });
    effect(() => {
      const src = this.src();
      this.engine?.setSrc(src);
    });
    effect(() => {
      this.triggerEntrance();
      this.engine?.trigger();
    });
    inject(DestroyRef).onDestroy(() => {
      cancel?.();
      this.engine?.dispose();
    });
  }

  private start(): void {
    const engine = new DitherVeilEngine(this.container, untracked(this.src), untracked(this.options), {
      onFirstFrame: () => this.isLive.set(true),
      onLost: () => {
        this.isLive.set(false);
        this.isUnavailable.set(true);
      },
      onRestored: () => {
        engine.dispose();
        this.start();
      },
    });
    this.engine = engine;
    this.isUnavailable.set(!engine.isSupported);
  }
}
