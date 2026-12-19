import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
} from '@angular/core';

const parseAxes = (settings: string) =>
  new Map(
    settings.split(',').map((part) => {
      const [name, value] = part.trim().split(' ');
      return [name.replace(/['"]/g, ''), parseFloat(value)] as const;
    }),
  );

/** Letters gain weight as the pointer comes close to them. */
@Component({
  selector: 'app-variable-proximity',
  templateUrl: './variable-proximity.component.html',
  host: { class: 'variable-proximity', style: 'display: inline' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VariableProximityComponent {
  readonly label = input.required<string>();
  readonly radius = input(50);
  readonly fromFontVariationSettings = input.required<string>();
  readonly toFontVariationSettings = input.required<string>();

  protected readonly words = computed(() =>
    this.label()
      .split(' ')
      .map((word) => [...word]),
  );
  private readonly axes = computed(() => {
    const to = parseAxes(this.toFontVariationSettings());
    return [...parseAxes(this.fromFontVariationSettings())].map(([axis, from]) => ({
      axis,
      from,
      to: to.get(axis) ?? from,
    }));
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let frame = 0;
      let x = 0;
      let y = 0;
      const queue = (point: { clientX: number; clientY: number }) => {
        x = point.clientX;
        y = point.clientY;
        frame ||= requestAnimationFrame(() => {
          frame = 0;
          this.paint(x, y);
        });
      };
      const onMouse = (event: MouseEvent) => queue(event);
      const onTouch = (event: TouchEvent) => queue(event.touches[0]);
      window.addEventListener('mousemove', onMouse, { passive: true });
      window.addEventListener('touchmove', onTouch, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        window.removeEventListener('mousemove', onMouse);
        window.removeEventListener('touchmove', onTouch);
      });
    });
  }

  private paint(x: number, y: number): void {
    const letters = [...this.host.querySelectorAll<HTMLElement>('[data-letter]')];
    const distances = letters.map((letter) => {
      const box = letter.getBoundingClientRect();
      return Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2);
    });
    letters.forEach((letter, index) => {
      const near = Math.max(0, 1 - distances[index] / this.radius());
      letter.style.fontVariationSettings = near
        ? this.axes()
            .map(({ axis, from, to }) => `'${axis}' ${from + (to - from) * near}`)
            .join(', ')
        : this.fromFontVariationSettings();
    });
  }
}
