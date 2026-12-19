import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input } from '@angular/core';
import { scramble } from './scramble';

const GLYPHS = '!@#$*%&?/><{}[]~';

@Component({
  selector: 'app-kicker-scramble-text',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KickerScrambleTextComponent {
  readonly target = input.required<string>();
  readonly delayMs = input(550);
  readonly speed = input(32);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    effect((onCleanup) => {
      const write = (text: string) => (host.textContent = text);
      write(this.target());
      onCleanup(scramble(this.target(), GLYPHS, this.speed(), write, this.delayMs()));
    });
  }
}
