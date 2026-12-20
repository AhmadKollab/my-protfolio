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
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  FolderEngine,
  MAX_ITEMS,
  backPath,
  luma,
  measureFolder,
  mixRgb,
  parseColor,
  rgbString,
  type FolderHost,
  type FolderItem,
  type FolderSettings,
} from './folder.engine';
import { folderGlass, type GlassClient } from './folder-glass';

export interface FolderOptions {
  mode?: 'flap';
  variant?: 'solid' | 'glass' | 'matte';
  theme?: 'dark' | 'light';
  color: string;
  label: string;
  size?: number;
  /** Leave undefined to let the folder manage its own open state. */
  open?: boolean;
  intro?: boolean;
  introDelay?: number;
  outro?: boolean;
  outroDelay?: number;
}

const BLACK = [0, 0, 0];
const WHITE = [255, 255, 255];
const PAPER = '#ffffff';
const FROST = 0.25;
/** Keeps the glass until the folder has finished closing. */
const GLASS_RELEASE_MS = 600;
/** Room for the open folder, which is drawn slightly larger than a closed one. */
const GLASS_ROOM = 1.2;

/** A glass folder whose papers can be spread, dragged and zoomed. */
@Component({
  selector: 'app-folder',
  templateUrl: './folder.component.html',
  host: {
    class: 'folder-root',
    'data-mode': 'flap',
    'data-draggable': '',
    '[attr.data-variant]': "options().variant ?? 'solid'",
    '[attr.data-theme]': "options().theme ?? 'dark'",
    '[attr.data-open]': "isOpen() ? '' : null",
    '[style]': 'vars()',
    '(pointerenter)': 'isHovered.set(true)',
    '(pointerleave)': 'isHovered.set(false)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FolderComponent {
  readonly items = input.required<FolderItem[]>();
  readonly options = input.required<FolderOptions>();

  private readonly ground = viewChild.required<ElementRef<HTMLElement>>('ground');
  private readonly back = viewChild.required<ElementRef<HTMLElement>>('back');
  private readonly front = viewChild.required<ElementRef<HTMLElement>>('front');
  private readonly measure = viewChild.required<ElementRef<HTMLElement>>('measure');
  private readonly entryElements = viewChildren<ElementRef<HTMLElement>>('entry');

  private readonly injector = inject(Injector);
  private engine?: FolderEngine;
  private glassCanvas: HTMLCanvasElement | null = null;
  private readonly ownOpen = signal(false);
  private readonly labelWidth = signal(0);
  protected readonly outside = signal<number[]>([]);
  protected readonly isHovered = signal(false);

  protected readonly isOpen = computed(() => this.options().open ?? this.ownOpen());
  private readonly glass = computed(() => this.options().variant === 'glass');
  protected readonly entries = computed(() => this.items().slice(0, MAX_ITEMS));
  private readonly scale = computed(() => Math.max(0.3, this.options().size || 1));
  protected readonly geometry = computed(() =>
    measureFolder(false, this.scale(), this.labelWidth(), !!this.options().label, 'right'),
  );
  protected readonly total = computed(() => this.geometry().tabH + this.geometry().h);
  protected readonly shape = computed(() => backPath(this.geometry()));
  protected readonly clipPath = computed(() => `path('${this.shape()}')`);
  private readonly view = computed(() => {
    const { w } = this.geometry();
    const total = this.total();
    return { x: -0.25 * w, y: -0.1 * total, width: 1.5 * w, height: 1.3 * total };
  });
  private readonly depth = computed(() => Math.round(Math.max(this.geometry().w, this.geometry().h) * 5));

  private readonly tones = computed(() => {
    const rgb = parseColor(this.options().color);
    return { rgb, inside: mixRgb(rgb, BLACK, 0.08), back: mixRgb(rgb, BLACK, 0.16) };
  });

  private readonly settings = computed<FolderSettings>(() => {
    const { color, theme, intro = true, introDelay = 0, outro = false, outroDelay = 0 } = this.options();
    const g = this.geometry();
    const { rgb, inside, back } = this.tones();
    return {
      open: this.isOpen(),
      layout: 'spread',
      openOn: 'click',
      peek: true,
      intro,
      introDelay: Math.max(0, introDelay),
      outro,
      outroDelay: Math.max(0, outroDelay),
      draggable: true,
      zoomOnClick: true,
      closeOnOutsideClick: true,
      tilt: 0.5,
      bounce: 0.4,
      speed: 1,
      frost: FROST,
      count: this.entries().length,
      entries: this.entries(),
      glass: this.glass(),
      light: theme === 'light',
      tint: rgb,
      insideTop: rgbString(inside),
      insideBottom: rgbString(back),
      insideTone: [inside.map((v) => v / 255), back.map((v) => v / 255)],
      content: `flap|${this.scale()}|${PAPER}|${color}|${g.tabX}|${g.tabW}`,
      depth: this.depth(),
      view: this.view(),
      g,
    };
  });

  protected readonly vars = computed(() => {
    const g = this.geometry();
    const { rgb, inside, back } = this.tones();
    const paper = parseColor(PAPER);
    return {
      '--folder-rgb': rgb.join(', '),
      '--folder-base': rgbString(rgb),
      '--folder-front-top': rgbString(mixRgb(rgb, WHITE, 0.12)),
      '--folder-front-bottom': rgbString(mixRgb(rgb, BLACK, 0.06)),
      '--folder-inside-top': rgbString(inside),
      '--folder-inside-bottom': rgbString(back),
      '--folder-tab-ink': luma(back) > 0.6 ? 'rgba(0, 0, 0, 0.72)' : 'rgba(255, 255, 255, 0.92)',
      '--folder-paper': rgbString(paper),
      '--folder-paper-ink': rgbString(mixRgb(paper, BLACK, 0.11)),
      '--folder-paper-ink-strong': rgbString(mixRgb(paper, BLACK, 0.28)),
      '--folder-paper-text': rgbString(mixRgb(paper, BLACK, 0.72)),
      '--folder-w': `${g.w}px`,
      '--folder-h': `${g.h}px`,
      '--folder-tab-h': `${g.tabH}px`,
      '--folder-front-y': `${g.frontTop}px`,
      '--folder-front-h': `${g.frontH}px`,
      '--folder-r': `${g.r}px`,
      '--folder-front-radius': `${g.r}px`,
      '--folder-doc-w': `${g.docW}px`,
      '--folder-doc-h': `${g.docH}px`,
      '--folder-frost': `${(1.5 + FROST * 10) * this.scale()}px`,
      '--folder-depth': `${this.depth()}px`,
      '--folder-scale': `${this.scale()}`,
    };
  });

  constructor() {
    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let alive = true;
    destroyRef.onDestroy(() => (alive = false));

    afterNextRender(() => {
      const measure = () => this.labelWidth.set(this.measure().nativeElement.offsetWidth);
      measure();
      void document.fonts?.ready.then(() => alive && measure());
      this.mount(root, destroyRef);
    });
    effect(() => {
      const settings = this.settings();
      this.entryElements();
      this.placeGlass();
      this.engine?.update(settings);
    });
  }

  private mount(root: HTMLElement, destroyRef: DestroyRef): void {
    const { entryElements } = this;
    const host: FolderHost = {
      root,
      back: this.back().nativeElement,
      front: this.front().nativeElement,
      ground: this.ground().nativeElement,
      cast: null,
      shade: null,
      glass: null,
      get items() {
        return untracked(entryElements).map((entry) => entry.nativeElement);
      },
      setOutside: (update) => this.outside.update(update),
      setOpen: (open) => this.ownOpen.set(open),
    };
    const engine = new FolderEngine(host, untracked(this.settings));
    this.engine = engine;
    destroyRef.onDestroy(() => engine.dispose());

    if (untracked(this.glass)) this.shareGlass(host, engine, destroyRef);
  }

  /** Borrows the shared glass while the folder is hovered or open. */
  private shareGlass(host: FolderHost, engine: FolderEngine, destroyRef: DestroyRef): void {
    let showing = 0;
    const client: GlassClient = {
      attach: (canvas, renderer) => {
        host.glass = this.glassCanvas = canvas;
        engine.renderer = renderer;
        untracked(() => this.placeGlass());
        // The canvas still shows the previous folder until it is painted again. That waits for the next
        // frame, because reading sizes while the page is being changed makes it lay out twice.
        showing = requestAnimationFrame(() => {
          engine.actions?.redraw();
          this.front().nativeElement.after(canvas);
          host.root.setAttribute('data-gl', '');
        });
      },
      detach: () => {
        cancelAnimationFrame(showing);
        this.glassCanvas?.remove();
        host.glass = this.glassCanvas = engine.renderer = null;
        host.root.removeAttribute('data-gl');
      },
      glassSize: () => {
        const { width, height } = untracked(this.view);
        return [width * GLASS_ROOM, height * GLASS_ROOM];
      },
    };
    folderGlass.join(client);
    let timer = 0;
    const borrow = effect(
      (onCleanup) => {
        if (!this.isHovered() && !this.isOpen()) return;
        clearTimeout(timer);
        folderGlass.request(client);
        onCleanup(() => (timer = window.setTimeout(() => folderGlass.release(client), GLASS_RELEASE_MS)));
      },
      { injector: this.injector },
    );
    destroyRef.onDestroy(() => {
      borrow.destroy();
      clearTimeout(timer);
      folderGlass.leave(client);
    });
  }

  private placeGlass(): void {
    const { x, y } = this.view();
    if (!this.glassCanvas) return;
    Object.assign(this.glassCanvas.style, { left: `${x}px`, top: `${y}px` });
  }

  protected toggle(): void {
    if (this.engine?.actions?.blur()) return;
    this.ownOpen.update((open) => !open);
  }

  protected onStageKey(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    this.toggle();
  }

  protected onItemClick(event: MouseEvent, index: number): void {
    const actions = this.engine?.actions;
    if (!actions) return;
    if (actions.consumeClick()) {
      event.stopPropagation();
      return;
    }
    if (!actions.interactive(index)) return;
    event.stopPropagation();
    actions.select(index);
  }

  protected onItemKey(event: KeyboardEvent, index: number, interactive: boolean): void {
    if (!interactive || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    event.stopPropagation();
    this.engine?.actions?.select(index);
  }
}
