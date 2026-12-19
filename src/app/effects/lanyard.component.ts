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
import { LanyardEngine, type LanyardSettings } from './lanyard.engine';

@Component({
  selector: 'app-lanyard',
  template: '',
  host: { class: 'lanyard', style: 'position: relative' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanyardComponent {
  readonly options = input.required<LanyardSettings>();

  private engine?: LanyardEngine;

  constructor() {
    const container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      this.engine = new LanyardEngine(container, untracked(this.options));
    });
    effect(() => {
      const options = this.options();
      this.engine?.update(options);
    });
    inject(DestroyRef).onDestroy(() => this.engine?.dispose());
  }
}
