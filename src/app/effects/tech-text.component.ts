import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { TechTextEngine, type TechTextSettings } from './tech-text.engine';

export interface TextBounds {
  left: number;
  right: number;
  width: number;
}

@Component({
  selector: 'app-tech-text',
  template: '<canvas #canvas class="tech-text-canvas"></canvas>',
  host: { class: 'tech-text', role: 'img', '[attr.aria-label]': 'options().text' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechTextComponent {
  readonly options = input.required<Partial<TechTextSettings>>();
  readonly layoutChange = output<TextBounds>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private engine?: TechTextEngine;

  constructor() {
    const container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      this.engine = new TechTextEngine(
        container,
        this.canvas().nativeElement,
        untracked(this.options),
        (bounds) => this.layoutChange.emit(bounds),
      );
    });
    effect(() => {
      const options = this.options();
      this.engine?.update(options);
    });
    inject(DestroyRef).onDestroy(() => this.engine?.dispose());
  }
}
