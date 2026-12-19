import {
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  OnInit,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { gsap } from 'gsap';
import { PRESENCE, PresenceMember } from './presence.directive';
import { TransitionOptions, defaultTransition, solve } from './solver';

export interface MotionTransition extends TransitionOptions {
  height?: TransitionOptions;
  width?: TransitionOptions;
  opacity?: TransitionOptions;
  x?: TransitionOptions;
  y?: TransitionOptions;
}

type Key = 'opacity' | 'x' | 'y' | 'scale' | 'width' | 'height';
type Value = number | string;

export type MotionTarget = Partial<Record<Key, Value>> & { transition?: MotionTransition };

interface Channel {
  value: number;
  unit: string;
  velocity: number;
  auto: boolean;
  tween: gsap.core.Tween | null;
}

const KEYS: Key[] = ['opacity', 'x', 'y', 'scale', 'width', 'height'];
const REST: Record<Key, Value> = { opacity: 1, x: 0, y: 0, scale: 1, width: 'auto', height: 'auto' };

const parse = (value: Value): { value: number; unit: string } =>
  typeof value === 'number'
    ? { value, unit: '' }
    : { value: parseFloat(value) || 0, unit: value.trim().endsWith('%') ? '%' : '' };

/**
 * The subset of Framer Motion's `motion.*` components this site uses, driven by GSAP:
 * `initial`, `animate` (the `motion` input), `exit`, `transition`, `whileHover` and `whileTap`.
 */
@Directive({ selector: '[motion]' })
export class MotionDirective implements OnInit, PresenceMember {
  readonly motion = input.required<MotionTarget>();
  readonly initial = input<MotionTarget | false>();
  readonly exit = input<MotionTarget>();
  readonly transition = input<MotionTransition>();
  readonly whileHover = input<MotionTarget>();
  readonly whileTap = input<MotionTarget>();
  readonly animationComplete = output<void>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly presence = inject(PRESENCE, { optional: true });
  private readonly channels = new Map<Key, Channel>();
  private goal: MotionTarget = {};
  private started = false;
  private leaving = false;
  private hovered = false;
  private pressed = false;
  private batch = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.presence?.members.add(this);
    destroyRef.onDestroy(() => {
      this.presence?.members.delete(this);
      this.channels.forEach((channel) => channel.tween?.kill());
      this.batch++;
    });
    effect(() => {
      this.motion();
      this.whileHover();
      this.whileTap();
      untracked(() => {
        if (this.started && !this.leaving) this.refresh(true);
      });
    });
    this.listen(destroyRef);
  }

  ngOnInit(): void {
    const initial = this.initial();
    const skip = initial === false || (this.presence?.skipInitial ?? false);
    this.set(skip ? this.motion() : (initial ?? {}));
    if (skip) this.goal = { ...this.motion() };
    afterNextRender(
      () => {
        this.started = true;
        if (!this.leaving) this.refresh(true);
      },
      { injector: this.injector },
    );
  }

  leave(done: () => void): boolean {
    const exit = this.exit();
    if (!exit) return false;
    this.leaving = true;
    this.animate(exit, done);
    return true;
  }

  reenter(): void {
    this.leaving = false;
    this.refresh(true);
  }

  private listen(destroyRef: DestroyRef): void {
    const on = (name: string, hovered: boolean | null, pressed: boolean) => {
      const handler = (event: Event) => {
        if (!this.whileHover() && !this.whileTap()) return;
        if (hovered !== null && (event as PointerEvent).pointerType === 'touch') return;
        if (hovered !== null) this.hovered = hovered;
        else this.pressed = pressed;
        if (this.started && !this.leaving) this.refresh(false);
      };
      const target: EventTarget = name === 'pointerup' || name === 'pointercancel' ? window : this.element;
      target.addEventListener(name, handler, { passive: true });
      destroyRef.onDestroy(() => target.removeEventListener(name, handler));
    };
    afterNextRender(
      () => {
        if (!this.whileHover() && !this.whileTap()) return;
        on('pointerenter', true, false);
        on('pointerleave', false, false);
        on('pointerdown', null, true);
        on('pointerup', null, false);
        on('pointercancel', null, false);
      },
      { injector: this.injector },
    );
  }

  private refresh(notify: boolean): void {
    const base = this.motion();
    const gestures = { ...this.whileHover(), ...this.whileTap() };
    const target: MotionTarget = {};
    for (const key of KEYS) {
      if (key in gestures && !(key in base)) target[key] = REST[key];
    }
    Object.assign(target, base, this.hovered ? this.whileHover() : {}, this.pressed ? this.whileTap() : {});
    this.animate(target, notify ? () => this.animationComplete.emit() : undefined);
  }

  /** Applies values immediately, without animating. */
  private set(target: MotionTarget): void {
    for (const key of KEYS) {
      const value = target[key];
      if (value === undefined) continue;
      const auto = value === 'auto';
      const parsed = auto ? { value: 0, unit: '' } : parse(value);
      this.channels.set(key, { ...parsed, velocity: 0, auto, tween: null });
    }
    this.render();
  }

  private animate(target: MotionTarget, complete?: () => void): void {
    const changed = KEYS.filter((key) => target[key] !== undefined && target[key] !== this.goal[key]);
    if (!changed.length) {
      if (complete && this.leaving) complete();
      return;
    }
    const batch = ++this.batch;
    let pending = changed.length;
    const done = () => {
      if (--pending === 0 && batch === this.batch) complete?.();
    };
    const shared = target.transition ?? this.transition();
    for (const key of changed) {
      this.goal[key] = target[key];
      this.start(key, target[key]!, shared, done);
    }
  }

  private start(key: Key, goal: Value, shared: MotionTransition | undefined, done: () => void): void {
    const channel = this.channels.get(key) ?? { ...this.read(key), velocity: 0, auto: false, tween: null };
    this.channels.set(key, channel);
    channel.tween?.kill();
    const toAuto = goal === 'auto';
    if (channel.auto) {
      channel.value = this.measure(key);
      channel.auto = false;
    }
    const to = toAuto ? { value: this.measureAuto(key), unit: '' } : parse(goal);
    if (to.unit !== channel.unit) {
      const unit = to.unit || channel.unit;
      if (to.value !== 0 && channel.value !== 0) channel.value = this.convert(key, channel, unit);
      channel.unit = unit;
    }

    const perKey = shared?.[key as keyof MotionTransition] as TransitionOptions | undefined;
    const base = typeof perKey === 'object' ? perKey : shared;
    const defined =
      base && (base.type ?? base.duration ?? base.ease ?? base.stiffness ?? base.damping) !== undefined;
    const delay = base?.delay ?? 0;
    const options = defined ? base : defaultTransition(key, to.value);
    const from = channel.value;
    const solver = solve(from, to.value, channel.velocity, options);

    const finish = () => {
      channel.value = to.value;
      channel.velocity = 0;
      channel.auto = toAuto;
      channel.tween = null;
      if (!to.value) channel.unit = '';
      this.render();
      done();
    };
    if (solver.duration <= 0 || from === to.value) {
      if (delay > 0) {
        channel.tween = gsap.delayedCall(delay, finish) as unknown as gsap.core.Tween;
      } else {
        finish();
      }
      return;
    }
    const clock = { t: 0 };
    channel.tween = gsap.to(clock, {
      t: solver.duration,
      duration: solver.duration,
      delay,
      ease: 'none',
      onUpdate: () => {
        channel.value = solver.at(clock.t);
        const back = Math.max(0, clock.t - 1 / 120);
        if (clock.t > back) channel.velocity = (channel.value - solver.at(back)) / (clock.t - back);
        this.render();
      },
      onComplete: finish,
    });
    this.render();
  }

  private read(key: Key): { value: number; unit: string } {
    if (key === 'opacity') return { value: parseFloat(getComputedStyle(this.element).opacity), unit: '' };
    if (key === 'width' || key === 'height') return { value: this.measure(key), unit: '' };
    return parse(REST[key]);
  }

  private measure(key: Key): number {
    return key === 'width' ? this.element.offsetWidth : this.element.offsetHeight;
  }

  private measureAuto(key: Key): number {
    const name = key as 'width' | 'height';
    const previous = this.element.style[name];
    this.element.style[name] = 'auto';
    const size = this.measure(key);
    this.element.style[name] = previous;
    return size;
  }

  private convert(key: Key, channel: Channel, unit: string): number {
    const size = (key === 'x' ? this.element.offsetWidth : this.element.offsetHeight) || 1;
    return unit === '%' ? (channel.value / size) * 100 : (channel.value / 100) * size;
  }

  private render(): void {
    const { style } = this.element;
    const { channels } = this;
    const opacity = channels.get('opacity');
    if (opacity) style.opacity = String(Math.min(1, Math.max(0, opacity.value)));
    for (const key of ['width', 'height'] as const) {
      const size = channels.get(key);
      if (size) style[key] = size.auto ? 'auto' : `${size.value}px`;
    }
    const x = channels.get('x');
    const y = channels.get('y');
    const scale = channels.get('scale');
    if (!x && !y && !scale) return;
    const parts: string[] = [];
    if (x?.value) parts.push(`translateX(${x.value}${x.unit || 'px'})`);
    if (y?.value) parts.push(`translateY(${y.value}${y.unit || 'px'})`);
    if (scale && scale.value !== 1) parts.push(`scale(${scale.value})`);
    style.transform = parts.join(' ') || 'none';
  }
}
