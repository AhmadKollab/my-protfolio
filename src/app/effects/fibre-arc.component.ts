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
import { whenIdle } from '@/shared/idle';
import { isCovered } from '@/shared/overlay';
import { FibreArcEngine, type FibreArcSettings } from './fibre-arc.engine';

/** Lets the entrance animation of the page finish before the shader compiles. */
const SETUP_DELAY = 2800;

/** The background picture is the first frame. It shows until WebGL starts, and whenever WebGL is missing. */
@Component({
  selector: 'app-fibre-arc',
  template: '',
  host: {
    class: 'overflow-hidden w-full h-full bg-cover bg-center',
    '[style.background-color]': 'options().background',
    '[style.background-image]': '"url(/backgrounds/fibre-arc.webp)"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FibreArcComponent {
  readonly options = input.required<FibreArcSettings>();
  private readonly container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private engine?: FibreArcEngine;

  constructor() {
    let cancel: (() => void) | undefined;
    afterNextRender(() => (cancel = whenIdle(() => this.start(), SETUP_DELAY)));
    effect(() => {
      const covered = isCovered();
      this.engine?.setPaused(covered);
    });
    inject(DestroyRef).onDestroy(() => {
      cancel?.();
      this.engine?.dispose();
    });
  }

  private start(): void {
    const engine = new FibreArcEngine(this.container, untracked(this.options), () => {
      engine.dispose();
      this.start();
    });
    engine.setPaused(untracked(isCovered));
    this.engine = engine;
  }
}
