import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import type { IconNode } from 'lucide';
import { IconDirective } from '@/shared/icon.directive';
import { GooeyNavEngine, PILLS, THEMES, contrastInk, parse } from './gooey-nav.engine';

export interface GooeyNavItem {
  label: string;
  icon: IconNode;
  iconSize: number;
  /** Accessible name, also when there is no visible label. */
  name: string;
}

export interface GooeyNavOptions {
  theme: 'dark' | 'light';
  color: string;
  colors: string[];
  size: 'sm' | 'md' | 'lg';
  frame: boolean;
  particleCount: number;
  spread: number;
  animationTime: number;
  timeVariance: number;
  gooeyness: number;
  wobble: number;
  hoverEffect: boolean;
}

@Component({
  selector: 'app-gooey-nav',
  imports: [IconDirective, NgTemplateOutlet],
  templateUrl: './gooey-nav.component.html',
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GooeyNavComponent {
  readonly items = input.required<GooeyNavItem[]>();
  readonly activeIndex = input.required<number>();
  readonly options = input.required<GooeyNavOptions>();
  readonly navChange = output<number>();

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly overlay = viewChild.required<ElementRef<HTMLElement>>('overlay');
  private readonly fallback = viewChild.required<ElementRef<HTMLElement>>('fallback');
  private engine?: GooeyNavEngine;

  protected readonly vars = computed(() => {
    const { theme, color } = this.options();
    return { ...THEMES[theme], '--gn-pill': color, '--gn-active-ink': contrastInk(parse(color)) };
  });

  private readonly settings = computed(() => {
    const { theme, color, colors, ...rest } = this.options();
    const pill = PILLS[theme];
    return {
      ...rest,
      pillRgb: parse(color),
      tints: colors.map(parse),
      hoverRgb: parse(pill.hover),
      shadow: pill.shadow,
    };
  });

  constructor() {
    afterNextRender(() => {
      const host = {
        stage: this.stage().nativeElement,
        canvas: this.canvas().nativeElement,
        list: this.list().nativeElement,
        overlay: this.overlay().nativeElement,
        fallback: this.fallback().nativeElement,
      };
      this.engine = new GooeyNavEngine(host, untracked(this.settings), untracked(this.activeIndex));
    });
    effect(() => {
      const settings = this.settings();
      this.engine?.update(settings);
    });
    effect(() => {
      const index = this.activeIndex();
      this.engine?.go(index);
    });
    inject(DestroyRef).onDestroy(() => this.engine?.dispose());
  }

  protected select(index: number): void {
    if (index !== this.activeIndex()) this.navChange.emit(index);
  }
}
