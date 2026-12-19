/** Easing and spring maths matching Framer Motion's defaults, sampled by GSAP tweens. */

export type Bezier = readonly [number, number, number, number] | readonly number[];
export type EaseName = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

export interface TransitionOptions {
  type?: 'spring' | 'tween';
  duration?: number;
  delay?: number;
  ease?: Bezier | EaseName | string;
  stiffness?: number;
  damping?: number;
  mass?: number;
}

export interface Solver {
  duration: number;
  at: (seconds: number) => number;
}

const NAMED: Record<string, Bezier> = {
  easeIn: [0.42, 0, 1, 1],
  easeOut: [0, 0, 0.58, 1],
  easeInOut: [0.42, 0, 0.58, 1],
};

export function cubicBezier([x1, y1, x2, y2]: Bezier): (p: number) => number {
  const curve = (t: number, a: number, b: number) =>
    (((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t + 3 * a) * t;
  return (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = p;
    for (let i = 0; i < 24; i++) {
      const x = curve(t, x1, x2) - p;
      if (Math.abs(x) < 1e-7) break;
      if (x > 0) hi = t;
      else lo = t;
      t = (lo + hi) / 2;
    }
    return curve(t, y1, y2);
  };
}

function tween(from: number, to: number, options: TransitionOptions): Solver {
  const duration = options.duration ?? 0.3;
  const { ease } = options;
  const bezier = Array.isArray(ease) ? (ease as Bezier) : NAMED[(ease as string) ?? 'easeInOut'];
  const fn = ease === 'linear' ? (p: number) => p : cubicBezier(bezier ?? NAMED['easeInOut']);
  return { duration, at: (t) => from + (to - from) * fn(duration > 0 ? Math.min(1, t / duration) : 1) };
}

function spring(from: number, to: number, velocity: number, options: TransitionOptions): Solver {
  const { stiffness = 100, damping = 10, mass = 1 } = options;
  const delta = to - from;
  const omega = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  let at: (t: number) => number;
  if (zeta < 1) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const a = (zeta * omega * delta - velocity) / wd;
    at = (t) => to - Math.exp(-zeta * omega * t) * (a * Math.sin(wd * t) + delta * Math.cos(wd * t));
  } else if (zeta === 1) {
    at = (t) => to - Math.exp(-omega * t) * (delta + (omega * delta - velocity) * t);
  } else {
    const wd = omega * Math.sqrt(zeta * zeta - 1);
    at = (t) => {
      const f = Math.min(wd * t, 300);
      return (
        to -
        (Math.exp(-zeta * omega * t) *
          ((zeta * omega * delta - velocity) * Math.sinh(f) + wd * delta * Math.cosh(f))) /
          wd
      );
    };
  }
  const fine = Math.abs(delta) < 5;
  const restDelta = fine ? 0.005 : 0.5;
  const restSpeed = fine ? 0.01 : 2;
  const step = 1 / 60;
  let duration = step;
  for (; duration < 10; duration += step) {
    const speed = Math.abs(at(duration) - at(duration - step)) / step;
    if (Math.abs(to - at(duration)) <= restDelta && speed <= restSpeed) break;
  }
  return { duration, at };
}

export function solve(from: number, to: number, velocity: number, options: TransitionOptions): Solver {
  return options.type === 'spring' ? spring(from, to, velocity, options) : tween(from, to, options);
}

/** What Framer Motion picks when no transition is given for a property. */
export function defaultTransition(key: string, to: number): TransitionOptions {
  if (key === 'x' || key === 'y') return { type: 'spring', stiffness: 500, damping: 25 };
  if (key === 'scale') {
    return { type: 'spring', stiffness: 550, damping: to === 0 ? 2 * Math.sqrt(550) : 30 };
  }
  return { duration: 0.3, ease: [0.25, 0.1, 0.35, 1] };
}
