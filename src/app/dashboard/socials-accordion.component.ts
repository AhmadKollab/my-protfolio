import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ArrowUpRight } from 'lucide';
import { SOCIAL_LINKS, type SocialLink } from '@/data/social-links';
import { IconDirective } from '@/shared/icon.directive';
import { MotionDirective, type MotionTransition } from '@/shared/motion.directive';
import { PresenceDirective } from '@/shared/presence.directive';

const MIN_WIDTH = 350;
const MIN_HEIGHT = 370;
const COLUMN = 326;

/** Pills that open into a note; the open pill links out on a second click. */
@Component({
  selector: 'app-socials-accordion',
  imports: [IconDirective, MotionDirective, PresenceDirective],
  templateUrl: './socials-accordion.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialsAccordionComponent {
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly titles = viewChildren<ElementRef<HTMLElement>>('title');

  protected readonly items = SOCIAL_LINKS;
  protected readonly icons = { ArrowUpRight };
  protected readonly column = COLUMN;
  protected readonly reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  protected readonly spring: MotionTransition = { type: 'spring', stiffness: 340, damping: 28, mass: 0.8 };
  protected readonly heightSpring: MotionTransition = this.reduce
    ? { duration: 0 }
    : { type: 'spring', stiffness: 340, damping: 34, mass: 0.8 };

  protected readonly active = signal(0);
  private readonly frame = signal({ width: MIN_WIDTH, height: MIN_HEIGHT });
  private readonly titleWidths = signal<number[]>([]);

  /** The stage is laid out at a fixed size and scaled to the card. */
  protected readonly scale = computed(() =>
    Math.min(this.frame().width / MIN_WIDTH, this.frame().height / MIN_HEIGHT),
  );
  protected readonly stageW = computed(() => this.frame().width / this.scale());
  protected readonly stageH = computed(() => this.frame().height / this.scale());

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const root = this.root().nativeElement;
      const titles = this.titles().map((title) => title.nativeElement);
      const observer = new ResizeObserver(() => {
        if (root.clientWidth && root.clientHeight) {
          this.frame.set({ width: root.clientWidth, height: root.clientHeight });
        }
        this.titleWidths.set(titles.map((title) => title.offsetWidth));
      });
      [root, ...titles].forEach((element) => observer.observe(element));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected closedW(item: SocialLink, index: number): number {
    const text = this.titleWidths()[index] || item.title.length * 9;
    return Math.min(COLUMN, Math.max(92, Math.round(text + 48)));
  }

  protected handlePillClick(index: number, item: SocialLink): void {
    if (this.active() !== index) this.active.set(index);
    else if (item.external) window.open(item.href, '_blank', 'noopener,noreferrer');
    else window.location.href = item.href;
  }

  protected onKey(event: KeyboardEvent, index: number, item: SocialLink): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    this.handlePillClick(index, item);
  }
}
