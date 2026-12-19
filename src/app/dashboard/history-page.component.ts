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
} from '@angular/core';
import { ChevronDown } from 'lucide';
import { FEATURED_REPOS, GITHUB_URL } from '@/data/site';
import { TIMELINE } from '@/data/timeline';
import { LanyardComponent } from '@/effects/lanyard.component';
import { IconDirective } from '@/shared/icon.directive';
import { viewport } from '@/shared/media';
import { MotionDirective } from '@/shared/motion.directive';
import { BodyPortalDirective } from '@/shared/portal.directive';
import { PresenceDirective } from '@/shared/presence.directive';
import {
  NO_STATS,
  createBadge,
  fetchGithubStats,
  loadBadgeAssets,
  type BadgeTextures,
} from './badge-textures';

/** The first entries open by themselves once the timeline has arrived. */
const AUTO_OPEN = TIMELINE.slice(0, 2).map((item) => item.id);

@Component({
  selector: 'app-history-page',
  imports: [BodyPortalDirective, IconDirective, LanyardComponent, MotionDirective, PresenceDirective],
  templateUrl: './history-page.component.html',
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
  protected readonly dropCount = signal(0);
  protected readonly exitDone = () => this.exitComplete.emit();

  private readonly textures = signal<BadgeTextures>(createBadge(NO_STATS));
  protected readonly frontTexture = computed(() => this.textures().front);
  protected readonly backTexture = computed(() => this.textures().back);
  protected readonly strapTexture = computed(() => this.textures().strap);

  constructor() {
    let alive = true;
    inject(DestroyRef).onDestroy(() => (alive = false));
    void Promise.all([fetchGithubStats(), loadBadgeAssets()]).then(([stats]) => {
      if (alive) this.textures.set(createBadge(stats));
    });

    let wasActive: boolean | undefined;
    effect(() => {
      const active = this.isActive();
      if (active && wasActive === false) this.dropCount.update((count) => count + 1);
      wasActive = active;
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
