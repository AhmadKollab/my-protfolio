import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { isCardOpen, isCovered } from '@/shared/overlay';

export interface PulseLinesOptions {
  gap: number;
  lineWidth: number;
  pulseWidth: number;
  /** Seconds for one pulse sweep. */
  duration: number;
  speed: number;
  backgroundColor: string;
  lineColor: string;
  colors: string[];
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function paletteAt(colors: string[], position: number): string {
  const scaled = Math.max(0, Math.min(1, position)) * (colors.length - 1);
  const index = Math.floor(scaled);
  const from = rgb(colors[index]);
  const to = rgb(colors[Math.min(index + 1, colors.length - 1)]);
  return `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * (scaled - index))).join(', ')})`;
}

/** One dash of 25 px every 275 px. A sweep moves them all by just over seven of these steps. */
const DASH = 25;
const STEP = 275;
const TRAVEL = 1985;

/**
 * The dashes that cross a line of this height during a sweep. Each has the colour it should show in the
 * middle of the line: the highlight halfway through the sweep, the plain colour at both ends.
 */
function dashes(height: number, colors: [string, string]): { y: number; color: string }[] {
  const above = Math.ceil(TRAVEL / STEP);
  return Array.from({ length: above + Math.ceil(height / STEP) + 1 }, (_, i) => {
    const y = (i - above) * STEP - DASH;
    const progress = Math.max(0, Math.min(1, (height / 2 - y) / TRAVEL));
    const share = Math.round((1 - Math.abs(2 * progress - 1)) * 100);
    return { y, color: `color-mix(in srgb, ${colors[1]} ${share}%, ${colors[0]})` };
  });
}

/**
 * Vertical hairlines with light pulses travelling along each one. Only the transform moves, and only
 * for three sweeps: an endless animation would redraw everything above it on every frame.
 */
@Component({
  selector: 'app-pulse-lines',
  template: `
    @for (line of lines(); track $index) {
      <div
        class="absolute inset-y-0"
        [style.left.px]="line.x - options().lineWidth / 2"
        [style.width.px]="options().lineWidth"
        [style.background]="options().lineColor"
      ></div>
      <div
        class="pulses"
        [class.paused]="isPaused()"
        [style.left.px]="line.x - options().pulseWidth / 2"
        [style.width.px]="options().pulseWidth"
        [style.animation-duration.s]="options().duration"
        [style.animation-delay]="line.delay"
      >
        @for (dash of line.dashes; track $index) {
          <span class="dash" [style.top.px]="dash.y" [style.background]="dash.color"></span>
        }
      </div>
    }
  `,
  styles: `
    .pulses {
      position: absolute;
      top: 0;
      animation: pulse-sweep 5s cubic-bezier(0.65, 0, 0.35, 1) 3 alternate-reverse backwards;
    }
    .dash {
      position: absolute;
      left: 0;
      width: 100%;
      height: ${DASH}px;
    }
    .paused {
      animation-play-state: paused;
    }
    :host-context(.lite) .pulses {
      animation: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .pulses {
        animation: none;
      }
    }
    @keyframes pulse-sweep {
      to {
        transform: translateY(${TRAVEL}px);
      }
    }
  `,
  host: {
    class: 'overflow-hidden relative w-full h-full min-w-0 min-h-0',
    '[style.background-color]': 'options().backgroundColor',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PulseLinesComponent {
  readonly options = input.required<PulseLinesOptions>();
  /** The pulses wait while a card or a window is open, to leave those animations the time they need. */
  protected readonly isPaused = computed(() => isCovered() || isCardOpen());
  protected readonly size = signal({ width: 0, height: 0 });

  protected readonly lines = computed(() => {
    const { gap, lineWidth, speed, colors } = this.options();
    const { width, height } = this.size();
    const fit = Math.ceil(width / (gap + lineWidth));
    const count = Math.max(1, fit) + (fit % 2 === 1 ? 1 : 0);
    return Array.from({ length: count }, (_, i) => {
      const t = count > 1 ? i / (count - 1) : 0;
      const color = paletteAt(colors, t);
      const highlight = paletteAt(colors, (t + 0.5) % 1);
      return {
        x: t * width,
        delay: `${((1 - Math.abs((i - count / 2) / count)) * speed) / 50}s`,
        dashes: dashes(height, [color, highlight]),
      };
    });
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const measure = () => this.size.set({ width: host.offsetWidth, height: host.offsetHeight });
      const observer = new ResizeObserver(measure);
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
