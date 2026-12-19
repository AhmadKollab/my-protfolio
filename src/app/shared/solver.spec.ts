import { cubicBezier, solve } from './solver';

describe('solver', () => {
  it('keeps the end points of an easing curve and stays monotonic', () => {
    const ease = cubicBezier([0.16, 1, 0.3, 1]);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.25)).toBeGreaterThan(0.25);
    expect(ease(0.6)).toBeGreaterThan(ease(0.5));
  });

  it('matches the CSS ease-in-out midpoint', () => {
    expect(cubicBezier([0.42, 0, 0.58, 1])(0.5)).toBeCloseTo(0.5, 5);
  });

  it('settles a spring on its target', () => {
    const spring = solve(90, 0, 0, { type: 'spring', stiffness: 280, damping: 28 });
    expect(spring.at(0)).toBeCloseTo(90);
    expect(Math.abs(spring.at(spring.duration))).toBeLessThanOrEqual(0.5);
    expect(spring.duration).toBeLessThan(1);
  });

  it('holds the target after a tween ends', () => {
    expect(solve(0, 10, 0, { duration: 0.2, ease: 'easeOut' }).at(5)).toBe(10);
  });
});
