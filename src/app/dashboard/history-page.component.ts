import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ChevronDown } from 'lucide';
import { FEATURED_REPOS, GITHUB_URL } from '@/data/site';
import { TIMELINE } from '@/data/timeline';
import { LanyardComponent } from '@/effects/lanyard.component';
import { IconDirective } from '@/shared/icon.directive';
import { whenIdle } from '@/shared/idle';
import { viewport } from '@/shared/media';
import { MotionDirective } from '@/shared/motion.directive';
import { BodyPortalDirective } from '@/shared/portal.directive';
import { PresenceDirective } from '@/shared/presence.directive';
import { prepareBadge, type BadgeTextures } from './badge-textures';

/** The first entries open by themselves once the timeline has arrived. */
const AUTO_OPEN = TIMELINE.slice(0, 2).map((item) => item.id);
/** The 3D badge is set up after the timeline has arrived, so it cannot interrupt the animation. */
const BADGE_DELAY = 1700;

@Component({
  selector: 'app-history-page',
  imports: [BodyPortalDirective, IconDirective, LanyardComponent, MotionDirective, PresenceDirective],
  templateUrl: './history-page.component.html',
  styles: `
    .timeline-shade {
      background: rgba(8, 7, 14, 0.55);
    }
    @media (min-width: 1024px) {
      .timeline-shade {
        background: linear-gradient(to right, rgba(8, 7, 14, 0.76) 70%, transparent);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoryPageComponent {
  readonly isActive = input(true);
  readonly isExiting = input(false);
  readonly exitComplete = output<void>();

  protected readonly icons = { ChevronDown };
  protected readonly timeline = TIMELINE;
  protected readonly githubUrl = GITHUB_URL;
  protected readonly repoUrls = FEATURED_REPOS.map((repo) => repo.url);
  protected readonly mobileLanyard = {
    containerHeight: 'h-[280px] sm:h-[310px]',
    size: 0.8,
    strapLength: 0.25,
    anchor: 0.5,
  };
  protected readonly isMobile = viewport(() => window.innerWidth < 1024);
  protected readonly expandedIds = signal<Record<string, boolean>>({});
  protected readonly exitDone = () => this.exitComplete.emit();

  private readonly textures = signal<BadgeTextures | null>(null);
  private readonly isSettled = signal(false);
  /** The badge holds a WebGL context, so it only exists while this page is open. */
  protected readonly badge = computed(() => (this.isSettled() ? this.textures() : null));

  constructor() {
    inject(DestroyRef).onDestroy(prepareBadge((textures) => this.textures.set(textures)));

    let enteredAt = 0;
    effect(() => {
      if (!this.isActive()) return;
      enteredAt = performance.now();
      // Downloads three.js while the timeline arrives.
      void import('@/effects/lanyard.engine');
    });
    effect((onCleanup) => {
      const isActive = this.isActive();
      if (!isActive && !this.isExiting()) this.isSettled.set(false);
      // Waits for the textures too: late ones must not start the setup while the page is leaving.
      else if (isActive && this.textures() && !untracked(this.isSettled)) {
        const wait = Math.max(0, enteredAt + BADGE_DELAY - performance.now());
        onCleanup(whenIdle(() => this.isSettled.set(true), wait));
      }
    });

    effect((onCleanup) => {
      if (!this.isActive() || this.isExiting()) return;
      this.expandedIds.set({});
      const timer = setTimeout(() => {
        this.expandedIds.update((ids) => ({
          ...ids,
          ...Object.fromEntries(AUTO_OPEN.map((id) => [id, true])),
        }));
      }, 1550);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected toggleExpand(id: string): void {
    this.expandedIds.update((ids) => ({ ...ids, [id]: !ids[id] }));
  }

  protected onKey(event: KeyboardEvent, id: string): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.toggleExpand(id);
  }
}
