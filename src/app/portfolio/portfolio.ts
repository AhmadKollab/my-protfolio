import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import {
  BASE,
  I18N,
  PROJECT_ORDER,
  type ProjectBase,
  type ProjectCopy,
  type ProjectId,
  type Translation,
} from './portfolio.data';

type Lang = 'en' | 'ar';
type Theme = 'dark' | 'light';
type View = 'home' | 'detail';

/** A project merged from its language-independent base and localized copy. */
export interface Project extends ProjectBase, ProjectCopy {
  id: ProjectId;
}

const LS_LANG = 'ak_lang';
const LS_THEME = 'ak_theme';

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.html',
  encapsulation: ViewEncapsulation.None,
})
export class Portfolio {
  /** Design props (were editor-configurable in the source); kept as defaults. */
  readonly reduceMotion = false;

  // ---- State ----
  readonly lang = signal<Lang>(readStored(LS_LANG, 'en') as Lang);
  readonly theme = signal<Theme>(readStored(LS_THEME, 'dark') as Theme);
  readonly view = signal<View>('home');
  readonly pid = signal<ProjectId | null>(null);
  readonly active = signal<string>('');
  readonly cvNote = signal<boolean>(false);

  // ---- Element refs ----
  private readonly rBar = viewChild<ElementRef<HTMLElement>>('rBar');
  private readonly rSpot = viewChild<ElementRef<HTMLElement>>('rSpot');
  private readonly rName = viewChild<ElementRef<HTMLInputElement>>('rName');
  private readonly rEmail = viewChild<ElementRef<HTMLInputElement>>('rEmail');
  private readonly rMsg = viewChild<ElementRef<HTMLTextAreaElement>>('rMsg');

  // ---- Derived view model ----
  readonly t = computed<Translation>(() => I18N[this.lang()]);
  readonly isHome = computed(() => this.view() === 'home');
  readonly isDetail = computed(() => this.view() === 'detail');
  readonly isDark = computed(() => this.theme() === 'dark');
  readonly isLight = computed(() => this.theme() === 'light');
  readonly backArrow = computed(() => (this.lang() === 'ar' ? '→' : '←'));

  readonly projects = computed<Project[]>(() => {
    const L = this.t();
    return PROJECT_ORDER.map((id) => ({ id, ...BASE[id], ...L.projects[id] }));
  });

  readonly proj = computed<Project>(() => {
    const list = this.projects();
    const id = this.pid();
    return (id && list.find((p) => p.id === id)) || list[0];
  });

  readonly navItems = computed(() => {
    const active = this.active();
    return this.t().nav.map((n) => ({ ...n, isActive: active === n.id }));
  });

  readonly marquee = computed<string[]>(() => {
    const items = this.t().skills.cats.flatMap((c) => c.items);
    return [...items, ...items];
  });

  readonly contactLinks = computed(() => {
    const L = this.t();
    return [
      { icon: '@', label: L.contact.lEmail, value: 'ahmed.w.kollab@gmail.com', href: 'mailto:ahmed.w.kollab@gmail.com' },
      { icon: 'GH', label: 'GitHub', value: 'github.com/AhmadKollab', href: 'https://github.com/AhmadKollab' },
      { icon: 'in', label: 'LinkedIn', value: 'linkedin.com/in/ahmad-kollab', href: 'https://www.linkedin.com/in/ahmad-kollab/' },
    ];
  });

  private io?: IntersectionObserver;
  private so?: IntersectionObserver;
  private tiltCur: Element | null = null;
  private cvTimer?: ReturnType<typeof setTimeout>;
  /** Becomes true after the first render so the effect below only reacts to changes. */
  private fxReady = false;

  constructor(private readonly hostRef: ElementRef<HTMLElement>) {
    // Reflect language/theme onto <body>/<html>.
    effect(() => {
      this.lang();
      this.theme();
      this.applyChrome();
    });

    // Rebuild scroll-driven effects when the view or language changes
    // (the rendered DOM is replaced, so observers must be re-attached).
    // Skipped on the initial run — afterNextRender does the first setup.
    effect(() => {
      this.view();
      this.lang();
      if (!this.fxReady) return;
      requestAnimationFrame(() => this.initFx());
    });

    afterNextRender(() => {
      this.applyChrome();
      this.initFx();
      this.fxReady = true;
    });
  }

  // ---- Chrome (body classes / direction / motion) ----
  private applyChrome(): void {
    const b = document.body;
    b.classList.toggle('light', this.theme() === 'light');
    b.dataset['lang'] = this.lang();
    document.documentElement.dir = this.lang() === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = this.lang();
    b.dataset['motion'] = this.reduceMotion ? 'off' : 'on';
  }

  // ---- Scroll / pointer effects ----
  @HostListener('window:scroll')
  onScroll(): void {
    const h = document.documentElement;
    const m = h.scrollHeight - h.clientHeight;
    const bar = this.rBar()?.nativeElement;
    if (bar) bar.style.width = (m > 0 ? (h.scrollTop / m) * 100 : 0) + '%';
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    if (this.reduceMotion) return;
    const spot = this.rSpot()?.nativeElement;
    if (spot) spot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    this.handleTilt(e);
  }

  private handleTilt(e: MouseEvent): void {
    const target = e.target as Element | null;
    const box = target?.closest ? target.closest('[data-tiltbox], [data-tiltdeep]') : null;
    if (this.tiltCur && this.tiltCur !== box) {
      const prev = this.tiltCur.hasAttribute('data-tilt')
        ? this.tiltCur
        : this.tiltCur.querySelector('[data-tilt]');
      if (prev) (prev as HTMLElement).style.transform = 'none';
      this.tiltCur = null;
    }
    if (!box) return;
    this.tiltCur = box;
    const inner = box.hasAttribute('data-tilt') ? box : box.querySelector('[data-tilt]');
    if (!inner) return;
    const mag = box.hasAttribute('data-tiltdeep') ? 6 : 10;
    const r = box.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    (inner as HTMLElement).style.transform =
      'rotateY(' + x * mag + 'deg) rotateX(' + -y * mag * 0.8 + 'deg) translateY(-4px)';
  }

  private initFx(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const root = this.hostRef.nativeElement;
    this.io?.disconnect();
    this.so?.disconnect();

    if (!this.reduceMotion) {
      this.io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              const d = +(el.dataset['rd'] || 0);
              setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'none';
              }, d);
              this.io!.unobserve(el);
            }
          });
        },
        { threshold: 0.1 },
      );
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
        if (el.dataset['rev']) return;
        el.dataset['rev'] = '1';
        if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
        el.style.opacity = '0';
        el.style.transform = 'translateY(26px)';
        el.style.transition = 'opacity .7s ease,transform .7s ease';
        el.dataset['rd'] = String((i % 4) * 90);
        this.io!.observe(el);
      });
    }

    this.so = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && this.active() !== entry.target.id) {
            this.active.set(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    root.querySelectorAll('[data-sec]').forEach((s) => this.so!.observe(s));
  }

  // ---- Navigation ----
  go(id: string): void {
    const doScroll = () => {
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.offsetTop - 76, behavior: 'smooth' });
    };
    if (this.view() !== 'home') {
      this.view.set('home');
      this.pid.set(null);
      setTimeout(doScroll, 80);
    } else {
      doScroll();
    }
  }

  openProject(id: ProjectId): void {
    this.view.set('detail');
    this.pid.set(id);
    window.scrollTo({ top: 0 });
  }

  goHome(): void {
    if (this.view() !== 'home') {
      this.view.set('home');
      this.pid.set(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleLang(): void {
    const l: Lang = this.lang() === 'en' ? 'ar' : 'en';
    writeStored(LS_LANG, l);
    this.lang.set(l);
  }

  toggleTheme(): void {
    const th: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    writeStored(LS_THEME, th);
    this.theme.set(th);
  }

  downloadCV(): void {
    this.cvNote.set(true);
    clearTimeout(this.cvTimer);
    this.cvTimer = setTimeout(() => this.cvNote.set(false), 2400);
  }

  send(): void {
    const n = this.rName()?.nativeElement.value || '';
    const e = this.rEmail()?.nativeElement.value || '';
    const m = this.rMsg()?.nativeElement.value || '';
    const subject = 'Portfolio contact — ' + (n || 'visitor');
    const body = m + '\n\n' + n + (e ? ' — ' + e : '');
    location.href =
      'mailto:ahmed.w.kollab@gmail.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body);
  }
}

function readStored(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function writeStored(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — ignore */
  }
}
