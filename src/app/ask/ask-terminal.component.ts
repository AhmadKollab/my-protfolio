import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CornerDownLeft, X } from 'lucide';
import { IconDirective } from '@/shared/icon.directive';
import { MotionDirective } from '@/shared/motion.directive';
import { trackOverlay } from '@/shared/overlay';
import { BodyPortalDirective } from '@/shared/portal.directive';
import { PresenceDirective } from '@/shared/presence.directive';
import { ask } from './ask';

interface Entry {
  question: string;
  answer: string;
  /** How much of the answer has been typed. */
  shown: string;
  caption: string;
}

const NO_MATCH = 'No match in my index. Try: rogue, rag, vision, stack, drivepal.';
const CHARS_PER_FRAME = 3;

const duration = (ms: number) => (ms < 0.1 ? '<0.1' : ms.toFixed(1));

/** A small search engine over my own words, dressed as a terminal. It runs entirely in the browser. */
@Component({
  selector: 'app-ask-terminal',
  imports: [BodyPortalDirective, IconDirective, MotionDirective, PresenceDirective],
  templateUrl: './ask-terminal.component.html',
  host: { '(window:keydown.escape)': 'isOpen() && closed.emit()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AskTerminalComponent {
  readonly isOpen = input.required<boolean>();
  readonly closed = output<void>();

  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  protected readonly icons = { CornerDownLeft, X };
  protected readonly chips = ['what did you build at rogue?', 'computer vision?', 'are you available?'];
  protected readonly entries = signal<Entry[]>([]);
  protected readonly announcement = signal('');

  private readonly isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private frame = 0;

  constructor() {
    trackOverlay(this.isOpen);
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
    effect((onCleanup) => {
      if (!this.isOpen()) return;
      const opener = document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';
      onCleanup(() => {
        document.body.style.overflow = '';
        untracked(() => this.finishTyping());
        opener?.focus({ preventScroll: true });
      });
    });
    effect(() => {
      const field = this.field()?.nativeElement;
      // On touch screens the keyboard would cover the suggestions.
      if (field && window.matchMedia('(pointer: fine)').matches) field.focus({ preventScroll: true });
    });
  }

  protected submit(event: Event, field: HTMLInputElement): void {
    event.preventDefault();
    this.run(field.value);
    field.value = '';
  }

  protected run(text: string): void {
    const question = text.trim().slice(0, 160);
    if (!question) return;
    this.finishTyping();
    const { passage, ms } = ask(question);
    const answer = passage?.text ?? NO_MATCH;
    const caption = passage ? `retrieved · ${passage.label} · ${duration(ms)} ms` : '';
    this.entries.update((entries) => [...entries, { question, answer, caption, shown: '' }]);
    this.announcement.set(answer);
    if (this.isStill) this.finishTyping();
    else this.frame = requestAnimationFrame(() => this.type());
    this.scrollDown();
  }

  /** Keeps Tab inside the window. */
  protected trap(event: Event, panel: HTMLElement): void {
    const { shiftKey } = event as KeyboardEvent;
    const items = [...panel.querySelectorAll<HTMLElement>('button, input')];
    const edge = shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (shiftKey ? items[items.length - 1] : items[0]).focus();
  }

  private type(): void {
    const { answer, shown } = this.entries()[this.entries().length - 1];
    this.show(answer.slice(0, shown.length + CHARS_PER_FRAME));
    this.scrollDown();
    if (shown.length < answer.length) this.frame = requestAnimationFrame(() => this.type());
  }

  private finishTyping(): void {
    cancelAnimationFrame(this.frame);
    const last = this.entries().at(-1);
    if (last && last.shown !== last.answer) this.show(last.answer);
  }

  private show(shown: string): void {
    this.entries.update((entries) => [...entries.slice(0, -1), { ...entries[entries.length - 1], shown }]);
  }

  private scrollDown(): void {
    const log = this.log()?.nativeElement;
    if (log) requestAnimationFrame(() => log.scrollTo({ top: log.scrollHeight }));
  }
}
