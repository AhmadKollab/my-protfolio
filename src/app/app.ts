import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { AskTerminalComponent } from './ask/ask-terminal.component';
import { CvViewerModalComponent } from './cv-viewer-modal.component';
import { ContactPageComponent } from './dashboard/contact-page.component';
import { HistoryPageComponent } from './dashboard/history-page.component';
import { ProfilePageComponent } from './dashboard/profile-page.component';
import { RegistryPageComponent } from './dashboard/registry-page.component';
import { HeroBackgroundComponent } from './effects/hero-background.component';
import { HeaderComponent } from './layout/header.component';
import { SiteFooterComponent } from './layout/site-footer.component';
import { SystemDockComponent } from './layout/system-dock.component';
import { tabFromHash, type Tab } from './layout/tabs';
import { whenIdle } from './shared/idle';

/** How long each page needs to animate out before the next one is mounted. */
const EXIT_MS: Record<Tab, number> = { profile: 520, projects: 780, experience: 540, contact: 480 };

const TOUCHABLE = 'button, a, [role="button"], input, textarea, select, .pointer-events-auto';

const isReload = () =>
  (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type ===
  'reload';

const urlFor = (tab: Tab) => (tab === 'profile' ? location.pathname + location.search : `#${tab}`);

@Component({
  selector: 'app-root',
  imports: [
    AskTerminalComponent,
    ContactPageComponent,
    CvViewerModalComponent,
    HeaderComponent,
    HeroBackgroundComponent,
    HistoryPageComponent,
    ProfilePageComponent,
    RegistryPageComponent,
    SiteFooterComponent,
    SystemDockComponent,
  ],
  templateUrl: './app.html',
  host: { '(window:popstate)': 'changeTab(tabInUrl(), false)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly activeTab = signal<Tab>(isReload() ? 'profile' : tabFromHash(location.hash));
  protected readonly pendingTab = signal<Tab | null>(null);
  protected readonly isLeaving = computed(() => this.pendingTab() !== null);
  protected readonly isProfile = computed(() => this.activeTab() === 'profile');
  protected readonly isDockVisible = signal(false);
  protected readonly isCvOpen = signal(false);
  protected readonly isAskOpen = signal(false);
  protected readonly cvTriggerRect = signal<DOMRect | null>(null);
  protected readonly hasVisitedExperience = signal(this.activeTab() === 'experience');
  protected readonly tabInUrl = () => tabFromHash(location.hash);

  private exitTimer = 0;

  constructor() {
    const cancels = this.prefetchPages();
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.exitTimer);
      cancels.forEach((cancel) => cancel());
    });
    document.documentElement.style.overscrollBehaviorX = 'none';
    if (isReload() || !history.state?.tab) {
      history.replaceState({ tab: this.activeTab() }, '', urlFor(this.activeTab()));
    }

    effect((onCleanup) => {
      if (!this.isProfile() || window.innerWidth >= 1024) return;
      onCleanup(this.lockTouchScroll());
    });
  }

  protected openCv(rect: DOMRect): void {
    this.cvTriggerRect.set(rect);
    this.isCvOpen.set(true);
  }

  protected changeTab(next: Tab, pushHistory = true): void {
    if (next === (this.pendingTab() ?? this.activeTab())) return;
    if (pushHistory && tabFromHash(location.hash) !== next) {
      history.pushState({ tab: next }, '', urlFor(next));
    }
    clearTimeout(this.exitTimer);
    if (next === this.activeTab()) {
      this.pendingTab.set(null);
      return;
    }
    this.pendingTab.set(next);
    this.exitTimer = window.setTimeout(() => this.finishSwitch(), EXIT_MS[this.activeTab()]);
  }

  protected finishSwitch(): void {
    const next = this.pendingTab();
    if (!next) return;
    clearTimeout(this.exitTimer);
    this.pendingTab.set(null);
    this.activeTab.set(next);
    if (next === 'experience') this.hasVisitedExperience.set(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /** Fetches the other pages once the first one has arrived. Large screens also draw the badge in advance. */
  private prefetchPages(): (() => void)[] {
    const fetchPages = whenIdle(() => {
      void import('./dashboard/registry-page.component');
      void import('./dashboard/contact-page.component');
      void import('./dashboard/history-page.component');
    }, 1000);
    if (window.innerWidth < 1024) return [fetchPages];
    return [fetchPages, whenIdle(() => this.hasVisitedExperience.set(true), 6000)];
  }

  private lockTouchScroll(): () => void {
    const elements = [document.documentElement, document.body];
    const prevent = (event: TouchEvent) => {
      if ((event.target as HTMLElement | null)?.closest(TOUCHABLE)) return;
      if (event.cancelable) event.preventDefault();
    };
    for (const { style } of elements) {
      style.overflow = 'hidden';
      style.height = '100dvh';
      style.overscrollBehavior = 'none';
    }
    document.body.style.touchAction = 'none';
    window.addEventListener('touchmove', prevent, { passive: false });
    return () => {
      for (const { style } of elements) {
        style.overflow = '';
        style.height = '';
        style.overscrollBehavior = '';
        style.overscrollBehaviorX = 'none';
      }
      document.body.style.touchAction = '';
      window.removeEventListener('touchmove', prevent);
    };
  }
}
