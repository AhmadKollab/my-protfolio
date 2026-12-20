import { ChangeDetectionStrategy, Component, ElementRef, effect, input, viewChild } from '@angular/core';

/**
 * Types its text out quickly. The hidden copy reserves the final size so nothing jumps, and the typed
 * copy is contained in it: a new letter lays out this line only, not the page around it.
 */
@Component({
  selector: 'app-fast-typing-text',
  template: `
    <span class="invisible pointer-events-none select-none" aria-hidden="true">{{
      text()
    }}</span>
    <span class="absolute inset-0 [contain:size_layout_style]"
      ><span #typed></span
      ><span
        #cursor
        class="inline-block w-[2.5px] h-[1em] ml-0.5 -mr-[4.5px] align-middle animate-pulse rounded-[1px]"
        style="background-color: var(--theme-accent)"
      ></span
    ></span>
  `,
  host: { class: 'relative inline-grid' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FastTypingTextComponent {
  readonly text = input.required<string>();
  readonly delay = input(120);
  readonly speed = input(10);
  readonly charsPerTick = input(2);

  private readonly typed = viewChild.required<ElementRef<HTMLElement>>('typed');
  private readonly cursor = viewChild.required<ElementRef<HTMLElement>>('cursor');

  constructor() {
    effect((onCleanup) => {
      const text = this.text();
      const speed = this.speed();
      const step = this.charsPerTick();
      const typed = this.typed().nativeElement;
      const cursor = this.cursor().nativeElement;
      let frame = 0;
      typed.textContent = '';
      cursor.style.display = '';
      const start = performance.now() + this.delay();
      const type = (now: number) => {
        const length = Math.max(0, Math.floor((now - start) / speed)) * step;
        if (length) typed.textContent = text.slice(0, length);
        if (length < text.length) frame = requestAnimationFrame(type);
        else cursor.style.display = 'none';
      };
      frame = requestAnimationFrame(type);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
