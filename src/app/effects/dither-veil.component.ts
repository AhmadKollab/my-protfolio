import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { DitherVeilEngine, type DitherVeilSettings } from './dither-veil.engine';

@Component({
  selector: 'app-dither-veil',
  template: '',
  host: { class: 'dither-veil' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DitherVeilComponent {
  readonly src = input.required<string>();
  readonly options = input<Partial<DitherVeilSettings>>({});
  /** Replays the colour entrance whenever the value changes. */
  readonly triggerEntrance = input<number>();

  private engine?: DitherVeilEngine;

  constructor() {
    const container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      this.engine = new DitherVeilEngine(container, untracked(this.src), untracked(this.options));
    });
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
    inject(DestroyRef).onDestroy(() => this.engine?.dispose());
  }
}
