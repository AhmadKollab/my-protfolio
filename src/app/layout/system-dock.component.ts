import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { gsap } from 'gsap';
import { Briefcase, Database, FileText, Mail, Terminal, User } from 'lucide';
import { GooeyNavComponent, type GooeyNavItem } from '@/effects/gooey-nav.component';
import { IconDirective } from '@/shared/icon.directive';
import { viewport } from '@/shared/media';
import { MotionDirective } from '@/shared/motion.directive';
import { ACCENT } from '@/shared/theme';
import { PresenceDirective } from '@/shared/presence.directive';
import { solve } from '@/shared/solver';
import { TABS, type Tab } from './tabs';

@Component({
  selector: 'app-system-dock',
  imports: [GooeyNavComponent, IconDirective, MotionDirective, PresenceDirective],
  templateUrl: './system-dock.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SystemDockComponent {
  readonly activeTab = input.required<Tab>();
  readonly isDockVisible = input.required<boolean>();
  readonly tabChange = output<Tab>();
  readonly dockVisible = output<boolean>();
  readonly askAhmad = output<void>();
  readonly viewCv = output<DOMRect>();

  private readonly dock = viewChild.required<ElementRef<HTMLElement>>('dock');
  private readonly injector = inject(Injector);

  protected readonly accent = ACCENT;
  protected readonly icons = { FileText };
  protected readonly isMobile = viewport(() => window.innerWidth < 1024);
  protected readonly isHovered = signal(false);
  protected readonly dockHeight = signal<number | null>(null);
  protected readonly activeIndex = computed(() => TABS.indexOf(this.activeTab()));
  protected readonly showCv = computed(() => this.isMobile() && this.activeTab() === 'profile');
  /** Where the CV button sat, so it can leave the layout without moving while it fades out. */
  protected readonly cvLeft = signal(0);

  protected readonly navItems = computed<GooeyNavItem[]>(() => {
    const mobile = this.isMobile();
    const entries = [
      ['HOME', User],
      ['PROJECTS', Database],
      ['EXPERIENCE', Briefcase],
      ['CONTACT', Mail],
      ['ASK AHMAD', Terminal],
    ] as const;
    return entries.map(([name, icon]) => ({
      name,
      icon,
      label: mobile ? '' : name,
      iconSize: mobile ? 20 : 18,
    }));
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    // A short peek so visitors learn that the dock exists.
    const timers = [
      setTimeout(() => this.dockVisible.emit(true), 400),
      setTimeout(() => this.dockVisible.emit(false), 2600),
    ];
    const onMove = (event: MouseEvent) => {
      if (window.innerHeight - event.clientY < 75) this.dockVisible.emit(true);
      else if (!this.isHovered()) this.dockVisible.emit(false);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    destroyRef.onDestroy(() => {
      timers.forEach(clearTimeout);
      window.removeEventListener('mousemove', onMove);
    });

    afterNextRender(() => {
      const element = this.dock().nativeElement;
      const observer = new ResizeObserver(() => this.dockHeight.set(element.offsetHeight));
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    this.slideOnCvToggle(destroyRef);
  }

  protected handleNavChange(index: number): void {
    // The item after the pages is an action, not a page.
    if (index < TABS.length) this.tabChange.emit(TABS[index]);
    else this.askAhmad.emit();
  }

  protected openCv(event: MouseEvent): void {
    this.viewCv.emit((event.currentTarget as HTMLElement).getBoundingClientRect());
  }

  /** The dock re-centres when the CV button comes or goes: animate from the old spot to the new one. */
  private slideOnCvToggle(destroyRef: DestroyRef): void {
    let first = true;
    let tween: gsap.core.Tween | undefined;
    effect(() => {
      this.showCv();
      if (first) {
        first = false;
        return;
      }
      const element = this.dock().nativeElement;
      const row = element.parentElement!;
      const before = element.getBoundingClientRect().left;
      const button = row.lastElementChild as HTMLElement;
      if (button !== element) this.cvLeft.set(button.offsetLeft);
      afterNextRender(
        () => {
          tween?.kill();
          element.style.translate = '';
          const offset = before - element.getBoundingClientRect().left;
          if (Math.abs(offset) < 1) return;
          const spring = solve(offset, 0, 0, { type: 'spring', stiffness: 280, damping: 28 });
          const clock = { t: 0 };
          const paint = () => (element.style.translate = `${spring.at(clock.t)}px`);
          paint();
          tween = gsap.to(clock, {
            t: spring.duration,
            duration: spring.duration,
            ease: 'none',
            onUpdate: paint,
            onComplete: () => (element.style.translate = ''),
          });
        },
        { injector: this.injector },
      );
    });
    destroyRef.onDestroy(() => tween?.kill());
  }
}
