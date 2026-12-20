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

/** Vertical hairlines with a light pulse travelling along each one. */
@Component({
  selector: 'app-pulse-lines',
  template: `
    <svg
      class="absolute left-0 top-0 w-full h-full pointer-events-none"
      [attr.viewBox]="'0 0 ' + size().width + ' ' + size().height"
      preserveAspectRatio="none"
    >
      @for (line of lines(); track $index) {
        <g [style.--delay]="line.delay" [style.--pulse]="line.pulse">
          <line
            [attr.x1]="line.x"
            y1="0"
            [attr.x2]="line.x"
            [attr.y2]="size().height"
            [attr.stroke]="options().lineColor"
            [attr.stroke-width]="options().lineWidth"
          />
          <line
            class="pulse"
            [attr.x1]="line.x"
            y1="0"
            [attr.x2]="line.x"
            [attr.y2]="size().height"
            [attr.stroke]="line.dash"
            [attr.stroke-width]="options().pulseWidth"
            [style.animation-duration.s]="options().duration"
          />
        </g>
      }
    </svg>
  `,
  styles: `
    .pulse {
      --dash-width: 25;
      --gap-width: 250;
      stroke-linecap: butt;
      stroke-dasharray: var(--dash-width) var(--gap-width);
      stroke-dashoffset: var(--dash-width);
      will-change: stroke, stroke-dashoffset;
      animation: pulse-sweep 5s cubic-bezier(0.65, 0, 0.35, 1) infinite alternate-reverse;
      animation-delay: var(--delay);
    }
    :host-context(.lite) .pulse {
      animation: none;
    }
    @keyframes pulse-sweep {
      0% {
        stroke-dashoffset: var(--dash-width);
      }
      50% {
        stroke: var(--pulse);
      }
      100% {
        stroke-dashoffset: calc(var(--gap-width) * -8px + 40px);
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
  protected readonly size = signal({ width: 0, height: 0 });

  protected readonly lines = computed(() => {
    const { gap, lineWidth, speed, colors } = this.options();
    const { width } = this.size();
    const fit = Math.ceil(width / (gap + lineWidth));
    const count = Math.max(1, fit) + (fit % 2 === 1 ? 1 : 0);
    return Array.from({ length: count }, (_, i) => {
      const t = count > 1 ? i / (count - 1) : 0;
      return {
        x: t * width,
        delay: `${((1 - Math.abs((i - count / 2) / count)) * speed) / 50}s`,
        dash: paletteAt(colors, t),
        pulse: paletteAt(colors, (t + 0.5) % 1),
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
