import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Github,
  Minus,
  Square,
  Terminal,
  X,
  Zap,
} from 'lucide';
import { PROJECTS, type Project, type ProjectLink } from '@/data/projects';
import { FastTypingTextComponent } from '@/effects/fast-typing-text.component';
import { FolderComponent } from '@/effects/folder.component';
import type { FolderItem } from '@/effects/folder.engine';
import { IconDirective } from '@/shared/icon.directive';
import { whenIdle } from '@/shared/idle';
import { isLite } from '@/shared/lite';
import { firstSentence } from '@/shared/first-sentence';
import { viewport } from '@/shared/media';
import { MotionDirective } from '@/shared/motion.directive';
import { isCardOpen, trackOverlay } from '@/shared/overlay';
import { BodyPortalDirective } from '@/shared/portal.directive';
import { ACCENT } from '@/shared/theme';
import { PresenceDirective, PresenceKeyDirective } from '@/shared/presence.directive';

import { ClassifiedFileComponent } from './classified-file.component';
import { ProjectMetricsComponent } from './project-metrics.component';

const THIRD = 'calc((100% - 36px) / 3)';
const DONE = new Set(['PRODUCTION', 'LIVE', 'COMPLETE']);
const SLIDE_MS = 3200;
/** After the cards have arrived. */
const DECODE_DELAY = 2500;
/** Time a card takes to close. */
const CLOSE_MS = 800;
/** Height of the dock and the gap below it. */
const DOCK_SPACE = 90;

function folderItems(project: Project): FolderItem[] {
  return [
    { title: project.details[0], description: project.category },
    { title: project.details[1], description: project.stack.slice(0, 3).join(' • ') },
    project.images[0]
      ? { image: project.images[0], title: `${project.name} Preview` }
      : { title: project.name, description: `Status: ${project.status}` },
  ];
}

@Component({
  selector: 'app-registry-page',
  imports: [
    ClassifiedFileComponent,
    ProjectMetricsComponent,
    BodyPortalDirective,
    FastTypingTextComponent,
    FolderComponent,
    IconDirective,
    MotionDirective,
    PresenceDirective,
    PresenceKeyDirective,
  ],
  templateUrl: './registry-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistryPageComponent {
  readonly isExiting = input(false);

  /** Pictures that are downloaded and decoded before their card opens. */
  private readonly decoded = new Map<string, HTMLImageElement>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly accent = ACCENT;
  protected readonly icons = {
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Eye,
    Github,
    Minus,
    Square,
    Terminal,
    X,
    Zap,
  };
  protected readonly projects = PROJECTS;
  protected readonly projectRows = Array.from({ length: Math.ceil(PROJECTS.length / 3) }, (_, i) =>
    PROJECTS.slice(i * 3, i * 3 + 3),
  );
  /** One line per collapsed card. */
  protected readonly summaries = new Map(
    PROJECTS.map((project) => [project.id, firstSentence(project.primaryDescription)]),
  );
  protected readonly folderItemsMap = new Map(PROJECTS.map((project) => [project.id, folderItems(project)]));
  protected readonly dots = Array.from({ length: 9 }, (_, i) => i);
  protected readonly isMobile = viewport(() => window.innerWidth < 768);

  protected readonly isLite = isLite;
  /** Lite mode jumps to the new size and only fades the content in. */
  protected readonly expandTransition = computed(() =>
    isLite()
      ? { height: { duration: 0 }, opacity: { duration: 0.2 } }
      : {
          height: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
          opacity: { duration: 0.35, ease: 'easeOut' as const },
        },
  );
  protected readonly collapseExit = computed(() => ({
    opacity: 0,
    height: 0,
    ...(isLite() && { transition: { duration: 0 } }),
  }));

  protected readonly selectedId = signal<string | null>(null);
  protected readonly clickOrigin = signal<{ x: number; y: number } | null>(null);
  protected readonly activeImageIndex = signal(0);
  protected readonly isMaximized = signal(false);
  protected readonly showMockupModal = signal(false);
  protected hasEntered = false;

  /** Keeps the last project while the window that shows it animates out. */
  protected readonly activeProject = linkedSignal<string | null, Project>({
    source: this.selectedId,
    computation: (id, previous) => PROJECTS.find((p) => p.id === id) ?? previous?.value ?? PROJECTS[0],
  });

  /** Every picture of the open project, for the large preview. */
  protected readonly gallery = computed(() => {
    const { images, phoneImages = [] } = this.activeProject();
    return [...images, ...phoneImages];
  });

  constructor() {
    trackOverlay(this.showMockupModal);
    let closing: ReturnType<typeof setTimeout>;
    effect((onCleanup) => {
      if (!this.selectedId()) return;
      clearTimeout(closing);
      isCardOpen.set(true);
      onCleanup(() => (closing = setTimeout(() => isCardOpen.set(false), CLOSE_MS)));
    });
    const destroyRef = inject(DestroyRef);
    const entered = setTimeout(() => (this.hasEntered = true), PROJECTS.length * 140 + 900);
    const onKey = (event: KeyboardEvent) => this.onKey(event);
    window.addEventListener('keydown', onKey);
    const cancelDecode = whenIdle(() => void this.decodeAll(), DECODE_DELAY);
    destroyRef.onDestroy(() => {
      cancelDecode();
      clearTimeout(entered);
      window.removeEventListener('keydown', onKey);
    });

    effect((onCleanup) => {
      const id = this.selectedId();
      const mobile = this.isMobile();
      untracked(() => {
        this.activeImageIndex.set(0);
        this.showMockupModal.set(false);
        if (!id || !mobile) this.isMaximized.set(false);
      });
      if (!id) return;
      const count = untracked(this.gallery).length;
      const slides =
        count > 1
          ? setInterval(() => this.activeImageIndex.update((i) => (i + 1) % count), SLIDE_MS)
          : undefined;
      // The later calls follow the card while it grows; in lite mode it has its full size at once.
      const delays = mobile ? [] : untracked(isLite) ? [70, 400] : [70, 400, 720];
      const scrolls = delays.map((delay) => setTimeout(() => this.scrollToCard(id), delay));
      if (mobile) document.body.style.overflow = 'hidden';
      onCleanup(() => {
        clearInterval(slides);
        scrolls.forEach(clearTimeout);
        document.body.style.overflow = '';
      });
    });
  }

  /** Decodes the first pictures of a card, so its screen is not black when it opens. */
  protected async decode({ images, phoneImages = [] }: Project): Promise<void> {
    const sources = [images[0], phoneImages[0]].filter(Boolean);
    await Promise.all(
      sources.map((source) => {
        const image = this.decoded.get(source) ?? new Image();
        if (!image.src) image.src = source;
        this.decoded.set(source, image);
        return image.decode().catch(() => undefined);
      }),
    );
  }

  /** One card after the other, to leave the connection and the processor free. */
  private async decodeAll(): Promise<void> {
    for (const project of PROJECTS) await this.decode(project);
  }

  protected isDone(project: Project): boolean {
    return DONE.has(project.status);
  }

  protected linksOf({ github, links = [] }: Project): ProjectLink[] {
    return github ? [{ label: 'View Source', url: github }, ...links] : links;
  }

  protected isGithub(link: ProjectLink): boolean {
    return link.url.startsWith('https://github.com/');
  }

  protected indexOf(project: Project): number {
    return PROJECTS.indexOf(project);
  }

  protected expandedIndexOf(row: Project[]): number {
    return this.isMobile() ? -1 : row.findIndex((project) => project.id === this.selectedId());
  }

  protected columns(expanded: number): string {
    if (expanded < 0) return [THIRD, THIRD, THIRD].join(' ');
    return [0, 1, 2].map((i) => (i === expanded ? '100%' : '0%')).join(' ');
  }

  protected expand(id: string, isExpanded: boolean): void {
    if (!isExpanded) this.selectedId.set(id);
  }

  protected handleCardClick(id: string, event: Event): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.clickOrigin.set({
      x: Math.round(rect.left + rect.width / 2 - window.innerWidth / 2),
      y: Math.round(rect.top + rect.height / 2 - window.innerHeight / 2),
    });
    this.selectedId.set(id);
  }

  protected step(event: Event, direction: number): void {
    event.stopPropagation();
    this.shift(direction);
  }

  private shift(direction: number): void {
    const count = this.gallery().length;
    this.activeImageIndex.update((index) => (index + direction + count) % count);
  }

  private onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.showMockupModal()) this.showMockupModal.set(false);
      else this.selectedId.set(null);
    } else if (this.showMockupModal() && this.gallery().length > 1) {
      if (event.key === 'ArrowLeft') this.shift(-1);
      else if (event.key === 'ArrowRight') this.shift(1);
    }
  }

  /** Centres the expanded card between the header and the dock. */
  private scrollToCard(id: string): void {
    const card = this.host.querySelector<HTMLElement>(`[data-project="${id}"]`);
    if (!card) return;
    const top = Math.max(document.querySelector('header')?.getBoundingClientRect().bottom ?? 100, 100);
    const rect = card.getBoundingClientRect();
    const height = Math.max(rect.height, card.scrollHeight);
    const gap = Math.max(28, (window.innerHeight - DOCK_SPACE - top - height) / 2);
    window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - top - gap), behavior: 'smooth' });
  }
}
