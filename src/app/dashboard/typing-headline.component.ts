import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { VariableProximityComponent } from '@/effects/variable-proximity.component';

const LINES = ["Let's build", 'something', 'Extraordinary.'];
const SPEED = 50;

@Component({
  selector: 'app-typing-headline',
  imports: [VariableProximityComponent],
  templateUrl: './typing-headline.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypingHeadlineComponent {
  protected readonly text1 = signal('');
  protected readonly text2 = signal('');
  protected readonly text3 = signal('');

  constructor() {
    const targets = [this.text1, this.text2, this.text3];
    let line = 0;
    let length = 0;
    let timer = 0;
    const type = () => {
      const text = LINES[line];
      if (length < text.length) {
        targets[line].set(text.slice(0, ++length) + '|');
      } else {
        targets[line].set(text);
        length = 0;
        if (++line === LINES.length) return;
      }
      timer = window.setTimeout(type, SPEED);
    };
    type();
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}
