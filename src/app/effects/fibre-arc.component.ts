import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { FibreArcEngine, type FibreArcSettings } from './fibre-arc.engine';

@Component({
  selector: 'app-fibre-arc',
  template: '<canvas #canvas aria-hidden="true" class="absolute inset-0 w-full h-full block"></canvas>',
  host: { class: 'overflow-hidden w-full h-full', '[style.background]': 'options().background' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FibreArcComponent {
  readonly options = input.required<FibreArcSettings>();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const engine = new FibreArcEngine(this.canvas().nativeElement, this.options());
      destroyRef.onDestroy(() => engine.dispose());
    });
  }
}
