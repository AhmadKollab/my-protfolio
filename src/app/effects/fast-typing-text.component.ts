import { ChangeDetectionStrategy, Component, ElementRef, effect, input, viewChild } from '@angular/core';

/** Types its text out quickly. The hidden copy reserves the final size so nothing jumps. */
@Component({
  selector: 'app-fast-typing-text',
  template: `
    <span class="invisible pointer-events-none select-none col-start-1 row-start-1" aria-hidden="true">{{
      text()
    }}</span>
    <span class="col-start-1 row-start-1"
      ><span #typed></span
      ><span
        #cursor
        class="inline-block w-[2.5px] h-[1em] ml-0.5 align-middle animate-pulse rounded-[1px]"
        style="background-color: var(--theme-accent)"
      ></span
    ></span>
  `,
  host: { class: 'inline-grid' },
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
      let length = 0;
      let interval = 0;
      typed.textContent = '';
      cursor.style.display = '';
      const timer = window.setTimeout(() => {
        interval = window.setInterval(() => {
          length = Math.min(text.length, length + step);
          typed.textContent = text.slice(0, length);
          if (length === text.length) {
            clearInterval(interval);
            cursor.style.display = 'none';
          }
        }, speed);
      }, this.delay());
      onCleanup(() => {
        clearTimeout(timer);
        clearInterval(interval);
      });
    });
  }
}
